import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircleIcon, LockIcon } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

const passwordSchema = z.object({
    password: z.string().min(1, "A senha atual é obrigatória"),
    newPassword: z.string().min(6, "A nova senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string().min(1, "Confirme a nova senha"),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
});

type PasswordForm = z.infer<typeof passwordSchema>;

export function PasswordTab({ user, token }: { user?: User; token?: string }) {
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<PasswordForm>({
        resolver: zodResolver(passwordSchema),
    });

    async function handleSave(data: PasswordForm) {
        setError(null);
        setSuccess(false);

        try {
            const res = await fetch(`${API_URL}/api/auth/reset-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: user?.email,
                    password: data.password,
                    newPassword: data.newPassword,
                }),
            });
            const resData = await res.json();
            if (!res.ok) { setError(resData.error ?? "Erro ao alterar a senha."); return; }
            setSuccess(true);
            reset();
            setTimeout(() => setSuccess(false), 4000);
        } catch {
            setError("Não foi possível conectar ao servidor.");
        }
    }

    return (
        <div className="panel-section">
            <div className="panel-section-header">
                <div className="panel-section-icon">
                    <LockIcon />
                </div>
                <div>
                    <h3>Alterar senha</h3>
                    <p>Mantenha sua conta segura</p>
                </div>
            </div>

            {success && (
                <div className="feedback-banner feedback-success">
                    ✓ Senha alterada com sucesso!
                </div>
            )}
            {error && (
                <div className="feedback-banner feedback-error">
                    <AlertCircleIcon size={14} /> {error}
                </div>
            )}

            <form className="profile-form" style={{ marginTop: "1rem" }} onSubmit={handleSubmit(handleSave)} noValidate>
                <div className="form-group">
                    <label htmlFor="password">Senha atual</label>
                    <input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        {...register("password")}
                    />
                    {errors.password && <span className="text-red-400 text-sm ml-2">{errors.password.message}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="newPassword">Nova senha</label>
                    <input
                        id="newPassword"
                        type="password"
                        placeholder="Mínimo de 6 caracteres"
                        {...register("newPassword")}
                    />
                    {errors.newPassword && <span className="text-red-400 text-sm ml-2">{errors.newPassword.message}</span>}
                </div>

                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirmar nova senha</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        placeholder="Digite a nova senha novamente"
                        {...register("confirmPassword")}
                    />
                    {errors.confirmPassword && <span className="text-red-400 text-sm ml-2">{errors.confirmPassword.message}</span>}
                </div>

                <div className="profile-form-actions">
                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? <><span className="btn-spinner" /> Salvando...</> : "Alterar senha"}
                    </button>
                </div>
            </form>
        </div>
    );
}