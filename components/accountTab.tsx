import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircleIcon, UserIcon } from "lucide-react";
import { formatDate, formatPhone } from "@/utils/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";


const profileSchema = z.object({
    full_name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres"),
    email: z.email({ message: "E-mail inválido" }),
    phone: z.string().min(11, "Telefone inválido"),
});
type ProfileForm = z.infer<typeof profileSchema>;

export function AccountTab({ user, token }: { user: User; token: string }) {
    const [editing, setEditing] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loadingProfile, setLoadingProfile] = useState(true);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            full_name: (user.user_metadata?.full_name as string) ?? "",
            phone: (user.user_metadata?.phone as string) ?? "",
            email: user.email ?? "",
        },
    });

    // Assistimos full_name para o avatar se atualizar dinamicamente enquanto digita
    const watchedFullName = watch("full_name");

    const loadProfile = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/api/customer/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) return;
            const data = await res.json();

            reset({
                full_name: data.full_name ?? user.user_metadata?.full_name ?? "",
                phone: data.phone ?? user.user_metadata?.phone ?? "",
                email: user.email ?? "",
            });
        } catch {
            // mantém defaultValues
        } finally {
            setLoadingProfile(false);
        }
    }, [token, user, reset]);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    async function handleSave(data: ProfileForm) {
        setError(null);
        setSuccess(false);
        try {
            const res = await fetch(`${API_URL}/api/customer/profile`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    full_name: data.full_name,
                    phone: data.phone,
                    email: data.email !== user.email ? data.email : undefined,
                }),
            });
            const resData = await res.json();
            if (!res.ok) { setError(resData.error ?? "Erro ao salvar."); return; }
            setSuccess(true);
            setEditing(false);
            setTimeout(() => setSuccess(false), 4000);
            await loadProfile();
        } catch {
            setError("Não foi possível conectar ao servidor.");
        }
    }

    return (
        <div className="panel-section">
            <div className="panel-section-header">
                <div className="panel-section-icon">
                    <UserIcon />
                </div>
                <div>
                    <h3>Minha conta</h3>
                    <p>Informações do seu perfil</p>
                </div>
            </div>

            <div className="account-avatar">
                <div className="avatar-circle">
                    {(watchedFullName || user.email || "?")[0].toUpperCase()}
                </div>
                <div>
                    <strong>{watchedFullName || "Usuário"}</strong>
                    <span>{user.email}</span>
                </div>
            </div>

            {success && (
                <div className="feedback-banner feedback-success">
                    ✓ Perfil atualizado com sucesso!
                </div>
            )}
            {error && (
                <div className="feedback-banner feedback-error">
                    <AlertCircleIcon size={14} /> {error}
                </div>
            )}

            {loadingProfile ? (
                <p className="panel-hint">Carregando dados do perfil...</p>
            ) : editing ? (
                <form className="profile-form" onSubmit={handleSubmit(handleSave)} noValidate>
                    <div className="form-group">
                        <label htmlFor="full_name">Nome completo</label>
                        <input
                            id="full_name"
                            type="text"
                            placeholder="Seu nome completo"
                            {...register("full_name")}
                        />
                        {errors.full_name && <span className="text-red-400  text-sm ml-2">{errors.full_name.message}</span>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">E-mail</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="seu@email.com"
                            {...register("email")}
                        />
                        {errors.email && <span className="text-red-400  text-sm ml-2">{errors.email.message}</span>}
                        <span className="text-gray-400  text-sm ml-2 italic">A alteração de e-mail pode exigir reconfirmação.</span>
                    </div>
                    <div className="form-group">
                        <label htmlFor="phone">Telefone</label>
                        <input
                            id="phone"
                            type="tel"
                            placeholder="(84) 00000-0000"
                            {...register("phone", {
                                onChange: (e) => {
                                    setValue("phone", formatPhone(e.target.value), { shouldValidate: true });
                                }
                            })}
                        />
                        {errors.phone && <span className="text-red-400  text-sm ml-2">{errors.phone.message}</span>}
                    </div>
                    <div className="profile-form-actions">
                        <button type="submit" className="btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? <><span className="btn-spinner" /> Salvando...</> : "Salvar alterações"}
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    <dl className="field-list">
                        <div className="field-item">
                            <dt>Nome completo</dt>
                            <dd>{watchedFullName || "—"}</dd>
                        </div>
                        <div className="field-item">
                            <dt>E-mail</dt>
                            <dd>{user.email ?? "—"}</dd>
                        </div>
                        <div className="field-item">
                            <dt>Telefone</dt>
                            <dd>{watch("phone") || "—"}</dd>
                        </div>
                        <div className="field-item">
                            <dt>Conta criada</dt>
                            <dd>{user.created_at ? formatDate(user.created_at) : "—"}</dd>
                        </div>
                        <div className="field-item">
                            <dt>ID da conta</dt>
                            <dd>{user.id}</dd>
                        </div>
                    </dl>
                    <button className="btn-secondary" style={{ marginTop: "1.5rem" }} onClick={() => setEditing(true)}>
                        ✏️ Editar informações
                    </button>
                </>
            )}
        </div>
    );
}