"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/client";
import { Eye, EyeOff } from "lucide-react";
import { getPasswordStrengthColor, getPasswordStrengthLabel, validatePasswordStrength } from "@/utils/password-strength";
import { cn } from "@/lib/utils";
import { formatPhone } from "@/utils/utils";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}

const registerSchema = z.object({
  fullName: z
    .string()
    .min(1, "O nome é obrigatório.")
    .refine(
      (value) => value.trim().split(" ").length >= 2,
      "Informe seu nome completo (nome e sobrenome)."
    ),
  email: z.email({ message: "Informe um e-mail válido." }),
  phone: z
    .string()
    .min(1, "O telefone é obrigatório.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 11;
    }, "Informe um telefone válido com DDD."),
  password: z
    .string()
    .min(1, "A senha é obrigatória.")
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
  confirmPassword: z.string().min(1, "Confirme a senha"),
}).refine(
  (data) => {
    const strength = validatePasswordStrength(data.password)
    return strength.isValid
  },
  {
    message: "Senha não atende aos requisitos de segurança",
    path: ["password"],
  }
)

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const supabase = createClient();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);


  const password = watch("password")
  const passwordStrength = password ? validatePasswordStrength(password) : null

  async function onSubmit(data: RegisterFormData) {
    setServerError(null);

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          fullName: data.fullName,
          phone: data.phone,
        },
      },
    });

    if (error) {
      setServerError(
        "Já existe um usuário cadastrado com este e-mail. Tente fazer login ou use outro e-mail."
      );
      return;
    }

    router.push("/home");
    router.refresh();
  }


  const strengthLabel = ["", "Muito fraca", "Fraca", "Regular", "Boa", "Forte"];
  const strengthClass = ["", "strength-1", "strength-2", "strength-3", "strength-4", "strength-5"];

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-bg">
          <div className="auth-bg-orb auth-bg-orb-1" />
          <div className="auth-bg-orb auth-bg-orb-2" />
          <div className="auth-bg-grid" />
        </div>
        <div className="auth-success-container">
          <div className="auth-success-card">
            <div className="auth-success-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="48" height="48">
                <path
                  d="M20 6L9 17L4 12"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2>Conta criada com sucesso!</h2>
            <p>
              Verifique seu e-mail para confirmar sua conta. Redirecionando para o
              login...
            </p>
            <div className="auth-success-progress" />
          </div>
        </div>
      </div>
    );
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
        <div className="auth-card auth-card-register">
          <div className="auth-card-header">
            <h2>Criar sua conta</h2>
            <p>Preencha os dados abaixo para se cadastrar</p>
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

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
            <div className={`form-group ${errors.fullName ? "form-group-error" : ""}`}>
              <label htmlFor="register-name" className="form-label">
                Nome completo
              </label>
              <div className="form-input-wrapper">
                <input
                  id="register-name"
                  type="text"
                  className="form-input"
                  placeholder="Seu nome completo"
                  autoComplete="name"
                  disabled={isSubmitting}
                  {...register("fullName")}
                />
              </div>
              {errors.fullName && <span className="form-error-msg">{errors.fullName.message}</span>}
            </div>

            {/* E-mail */}
            <div className={`form-group ${errors.email ? "form-group-error" : ""}`}>
              <label htmlFor="register-email" className="form-label">
                E-mail
              </label>
              <div className="form-input-wrapper">
                <input
                  id="register-email"
                  type="email"
                  className="form-input"
                  placeholder="seu@email.com"
                  autoComplete="email"
                  disabled={isSubmitting}
                  {...register("email")}
                />
              </div>
              {errors.email && <span className="form-error-msg">{errors.email.message}</span>}
            </div>
            <div className={`form-group ${errors.phone ? "form-group-error" : ""}`}>
              <label htmlFor="register-phone" className="form-label">
                Telefone / WhatsApp
              </label>
              <div className="form-input-wrapper">
                <input
                  id="register-phone"
                  type="tel"
                  className="form-input"
                  placeholder="(84) 99999-9999"
                  autoComplete="tel"
                  disabled={isSubmitting}
                  maxLength={15}
                  {...register("phone", {
                    onChange: (e) => {
                      setValue("phone", formatPhone(e.target.value), { shouldValidate: true });
                    }
                  })}
                />
              </div>
              {errors.phone && <span className="form-error-msg">{errors.phone.message}</span>}
            </div>

            {/* Senha */}
            <div className={`form-group ${errors.password ? "form-group-error" : ""}`}>
              <label htmlFor="register-password" className="form-label">
                Senha
              </label>
              <div className="form-input-wrapper">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="Mínimo 6 caracteres"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  {...register("password")}
                />
                <button
                  type="button"
                  className="form-input-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? (
                    <Eye width={16} height={16} />
                  ) : (
                    <EyeOff width={16} height={16} />
                  )}
                </button>
              </div>

              {/* {password && passwordStrength && (
                <div className="password-strength">
                  <div className={`password-strength-bar ${strengthClass[passwordStrength.score]}`}>
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`password-strength-segment ${i <= passwordStrength.score ? "active" : ""}`}
                      />
                    ))}
                  </div>
                  <span className={`password-strength-label ${strengthClass[passwordStrength.score]}`}>
                    {strengthLabel[passwordStrength.score]}
                  </span>
                </div>
              )} */}
              {errors.password && <span className="form-error-msg">{errors.password.message}</span>}
            </div>

            {/* Confirmar senha */}
            <div className={`form-group ${errors.confirmPassword ? "form-group-error" : ""}`}>
              <label htmlFor="register-confirm-password" className="form-label">
                Confirmar senha
              </label>
              <div className="form-input-wrapper">

                <input
                  id="register-confirm-password"
                  type={showConfirm ? "text" : "password"}
                  className="form-input"
                  placeholder="Repita sua senha"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  className="form-input-toggle"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showConfirm ? (
                    <Eye width={16} height={16} />
                  ) : (
                    <EyeOff width={16} height={16} />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="form-error-msg">{errors.confirmPassword.message}</span>
              )}
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              className="btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="btn-spinner" />
                  Criando conta...
                </>
              ) : (
                "Criar conta gratuita"
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Já tem uma conta?{" "}
              <Link href="/login" className="auth-link">
                Fazer login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
