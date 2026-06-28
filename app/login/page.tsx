"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/client";
import { Eye, EyeOff } from "lucide-react";


const loginSchema = z.object({
  email: z.email({ message: "Informe um e-mail válido." }),
  password: z
    .string()
    .min(1, "A senha é obrigatória.")
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    setServerError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setServerError(
        "E-mail ou senha inválidos. Verifique seus dados e tente novamente."
      );
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="auth-page">
      {/* Background decorativo */}
      <div className="auth-bg">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-bg-grid" />
      </div>

      {/* Painel direito - formulário */}
      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Bem-vindo de volta</h2>
            <p>Entre na sua conta para continuar</p>
          </div>

          {/* Erro do servidor */}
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

            <div className={`form-group ${errors.password ? "form-group-error" : ""}`}>
              <div className="form-label-row">
                <label htmlFor="login-password" className="form-label">
                  Senha
                </label>
                <a href="/forgot-password" className="form-link-small">
                  Esqueceu a senha?
                </a>
              </div>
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
                  Entrando...
                </>
              ) : (
                "Entrar na conta"
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Ainda não tem uma conta?{" "}
              <Link href="/register" className="auth-link">
                Criar conta gratuita
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
