"use client";

import { useState } from 'react';
import { createClient } from '@/lib/client';
import { useRouter } from 'next/navigation';

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { EyeOff, Eye } from 'lucide-react';


const resetPasswordSchema = z.object({
    password: z
        .string()
        .min(1, "A senha é obrigatória.")
        .min(6, "A senha deve ter pelo menos 6 caracteres."),
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;


export default function RedefinirSenhaPage() {
    const supabase = createClient();
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const [serverMessage, setServerMessage] = useState('');

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
    });

    const handleUpdatePassword = async (data: ResetPasswordFormData) => {
        setServerError(null);

        const { error: updateError } = await supabase.auth.updateUser({
            password: data.password
        });

        if (updateError) {
            setServerError(updateError.message);
        } else {
            await supabase.auth.signOut();
            setServerMessage('Senha atualizada com sucesso! Redirecionando...');
            setTimeout(() => {
                router.push('/login');
            }, 3000);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-bg">
                <div className="auth-bg-orb auth-bg-orb-1" />
                <div className="auth-bg-orb auth-bg-orb-2" />
                <div className="auth-bg-grid" />
            </div>

            <div className="auth-form-panel">
                <div className="auth-card">
                    <div className="auth-card-header">
                        <h2>Esqueceu sua senha?</h2>
                        <p>Digite seu e-mail para redefinir sua senha</p>
                    </div>
                    {serverError && (
                        <div className="auth-benefit" role="alert">
                            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                                <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            {serverError}
                        </div>
                    )}
                    {serverMessage && (
                        <div className="auth-success" role="alert">
                            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
                                <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            {serverMessage}
                        </div>
                    )}
                    <form onSubmit={handleSubmit(handleUpdatePassword)} className="auth-form" noValidate>
                        <div className={`form-group ${errors.password ? "form-group-error" : ""}`}>
                            <label htmlFor="login-password" className="form-label">
                                Senha
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    className="form-input"
                                    placeholder="Sua senha"
                                    autoComplete="current-password"
                                    disabled={isSubmitting}
                                    {...register("password")}
                                />
                                <button
                                    type="button"
                                    className="form-input-toggle"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                                >
                                    {showPassword ? (
                                        <EyeOff width={18} height={18} />
                                    ) : (
                                        <Eye width={18} height={18} />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <span className="form-error-msg" role="alert">
                                    {errors.password.message}
                                </span>
                            )}
                        </div>

                        <button
                            id="login-submit-btn"
                            type="submit"
                            className="btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <span className="btn-spinner" />
                                    Atualizando...
                                </>
                            ) : (
                                "Atualizar senha"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}