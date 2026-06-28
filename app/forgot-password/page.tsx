"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { createClient } from "@/lib/client";


const forgotPasswordSchema = z.object({
    email: z.email({ message: "Informe um e-mail válido." }),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
    const [serverError, setServerError] = useState('');
    const [serverMessage, setServerMessage] = useState('');
    const supabase = createClient();
    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
    });

    async function onSubmit(data: ForgotPasswordFormData) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(data.email, {
            // A URL do front-end para onde o usuário será enviado ao clicar no link do e-mail
            redirectTo: 'http://localhost:3000/api/auth/callback?next=/redefinir-senha',
        });

        if (resetError) {
            setServerError(resetError.message);
        } else {
            setServerMessage('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
        }
    }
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
                        <div className="auth-error" role="alert">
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
                    <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
                        <div className={`form-group ${errors.email ? "form-group-error" : ""}`}>
                            <label htmlFor="login-email" className="form-label">
                                E-mail
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="login-email"
                                    type="email"
                                    className="form-input"
                                    placeholder="seu@email.com"
                                    autoComplete="email"
                                    disabled={isSubmitting}
                                    {...register("email")}
                                />
                            </div>
                            {errors.email && (
                                <span className="form-error-msg" role="alert">
                                    {errors.email.message}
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
                                    Enviando...
                                </>
                            ) : (
                                "Enviar"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}