import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCallback, useEffect, useState } from "react";
import { Address } from "@/types/Custumer";
import { AlertCircleIcon, MapPin, Trash2, X } from "lucide-react";
import { PanelError, PanelLoading } from "./skeletons";


const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

const ESTADOS_BR = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

const addressSchema = z.object({
    label: z.string().min(1, "Identificação é obrigatória"),
    cep: z.string().min(8, "CEP inválido"),
    logradouro: z.string().min(1, "Logradouro é obrigatório"),
    numero: z.string().min(1, "Número é obrigatório"),
    complemento: z.string().optional(),
    bairro: z.string().min(1, "Bairro é obrigatório"),
    cidade: z.string().min(1, "Cidade é obrigatória"),
    estado: z.string().min(2, "Estado é obrigatório"),
});

type AddrForm = z.infer<typeof addressSchema>;

export function AddressesTab({ token }: { token: string }) {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<AddrForm>({
        resolver: zodResolver(addressSchema),
        defaultValues: { estado: "RN", complemento: "" },
    });

    const loadAddresses = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${API_URL}/api/addresses`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Erro ao carregar endereços.");
            setAddresses(await res.json());
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Erro desconhecido.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { loadAddresses(); }, [loadAddresses]);

    async function handleSave(data: AddrForm) {
        setSaveError(null);
        try {
            const res = await fetch(`${API_URL}/api/addresses`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...data, cep: data.cep.replace(/\D/g, "") }),
            });
            const resData = await res.json();
            if (!res.ok) { setSaveError(resData.error ?? "Erro ao salvar."); return; }
            setShowForm(false);
            reset();
            await loadAddresses();
        } catch {
            setSaveError("Não foi possível conectar ao servidor.");
        }
    }

    async function confirmDelete() {
        if (!confirmDeleteId) return;
        try {
            const res = await fetch(`${API_URL}/api/addresses/${confirmDeleteId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Erro ao deletar.");
            await loadAddresses();
        } catch {
            // silencioso
        } finally {
            setConfirmDeleteId(null);
        }
    }

    async function fetchViaCep(e: React.FocusEvent<HTMLInputElement>) {
        const cep = e.target.value;
        const digits = cep.replace(/\D/g, "");
        if (digits.length !== 8) return;
        try {
            const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
            const data = await res.json();
            if (!data.erro) {
                if (data.logradouro) setValue("logradouro", data.logradouro, { shouldValidate: true });
                if (data.bairro) setValue("bairro", data.bairro, { shouldValidate: true });
                if (data.localidade) setValue("cidade", data.localidade, { shouldValidate: true });
                if (data.uf) setValue("estado", data.uf, { shouldValidate: true });
            }
        } catch { /* silencioso */ }
    }

    if (loading) return <PanelLoading label="Carregando endereços..." />;
    if (error) return <PanelError message={error} />;

    return (
        <div className="">
            <div className="panel-section-header">
                <div className="panel-section-icon">
                    <MapPin />
                </div>
                <div>
                    <h3>Meus endereços</h3>
                    <p>{addresses.length} endereço{addresses.length !== 1 ? "s" : ""} cadastrado{addresses.length !== 1 ? "s" : ""}</p>
                </div>
                <button className="btn-add" onClick={() => setShowForm(true)}>
                    + Novo endereço
                </button>
            </div>

            {addresses.length === 0 && !showForm ? (
                <div className="empty-state">
                    <MapPin size={40} />
                    <p>Nenhum endereço cadastrado ainda.</p>
                    <button className="btn-secondary" onClick={() => setShowForm(true)}>
                        Adicionar endereço
                    </button>
                </div>
            ) : (
                <div className="addresses-cards">
                    {addresses.map((addr) => (
                        <div key={addr.id} className="address-card">
                            <div className="address-card-label">
                                <MapPin size={14} />
                                {addr.label}
                            </div>
                            <address className="address-card-body">
                                <span>{addr.logradouro}, {addr.numero}</span>
                                {addr.complemento && <span>{addr.complemento}</span>}
                                <span>{addr.bairro}</span>
                                <span>{addr.cidade} — {addr.estado} · CEP {addr.cep}</span>
                            </address>
                            <button
                                className="btn-ghost"
                                style={{ marginTop: "0.75rem", color: "var(--error, #f87171)", display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem" }}
                                onClick={() => setConfirmDeleteId(addr.id)}
                                title="Remover endereço"
                            >
                                <Trash2 size={14} /> Remover
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de confirmação de exclusão */}
            {confirmDeleteId && (
                <div className="modal-overlay" onClick={() => setConfirmDeleteId(null)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 380 }}>
                        <div className="modal-header">
                            <h4 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <Trash2 size={18} style={{ color: "var(--error, #f87171)" }} />
                                Remover endereço
                            </h4>
                            <button className="modal-close" onClick={() => setConfirmDeleteId(null)}><X /></button>
                        </div>
                        <div className="modal-body">
                            <p style={{ marginBottom: "1.5rem", color: "var(--muted, #94a3b8)" }}>
                                Tem certeza que deseja remover este endereço? Esta ação não pode ser desfeita.
                            </p>
                            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                                <button
                                    className="btn-primary"
                                    style={{ background: "var(--error, #ef4444)", borderColor: "var(--error, #ef4444)" }}
                                    onClick={confirmDelete}
                                >
                                    Sim, remover
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Formulário de novo endereço */}
            {showForm && (
                <div className="modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h4>Novo endereço</h4>
                            <button className="modal-close" onClick={() => setShowForm(false)}><X /></button>
                        </div>
                        <div className="modal-body">
                            {saveError && (
                                <div className="auth-error" role="alert">
                                    <AlertCircleIcon /> {saveError}
                                </div>
                            )}
                            <form onSubmit={handleSubmit(handleSave)} className="addr-form">
                                <div className="addr-form-row addr-full">
                                    <label htmlFor="addr-label">Identificação <span className="req">*</span></label>
                                    <input id="addr-label" {...register("label")} placeholder="Ex.: Casa, Empresa..." />
                                    {errors.label && <span className="text-red-400 text-sm">{errors.label.message}</span>}
                                </div>

                                <div className="addr-form-row addr-cep">
                                    <label htmlFor="addr-cep">CEP <span className="req">*</span></label>
                                    <input
                                        id="addr-cep"
                                        {...register("cep")}
                                        onBlur={fetchViaCep}
                                        placeholder="00000-000" maxLength={9}
                                    />
                                    {errors.cep && <span className="text-red-400 text-sm">{errors.cep.message}</span>}
                                </div>

                                <div className="addr-form-row addr-logradouro">
                                    <label htmlFor="addr-logradouro">Logradouro <span className="req">*</span></label>
                                    <input id="addr-logradouro" {...register("logradouro")} placeholder="Rua, Av., Travessa..." />
                                    {errors.logradouro && <span className="text-red-400 text-sm">{errors.logradouro.message}</span>}
                                </div>

                                <div className="addr-form-row addr-numero">
                                    <label htmlFor="addr-numero">Número <span className="req">*</span></label>
                                    <input id="addr-numero" {...register("numero")} placeholder="Ex.: 42" />
                                    {errors.numero && <span className="text-red-400 text-sm">{errors.numero.message}</span>}
                                </div>

                                <div className="addr-form-row addr-comp">
                                    <label htmlFor="addr-comp">Complemento</label>
                                    <input id="addr-comp" {...register("complemento")} placeholder="Apto, Bloco..." />
                                </div>

                                <div className="addr-form-row addr-bairro">
                                    <label htmlFor="addr-bairro">Bairro <span className="req">*</span></label>
                                    <input id="addr-bairro" {...register("bairro")} />
                                    {errors.bairro && <span className="text-red-400 text-sm">{errors.bairro.message}</span>}
                                </div>

                                <div className="addr-form-row addr-cidade">
                                    <label htmlFor="addr-cidade">Cidade <span className="req">*</span></label>
                                    <input id="addr-cidade" {...register("cidade")} />
                                    {errors.cidade && <span className="text-red-400 text-sm">{errors.cidade.message}</span>}
                                </div>

                                <div className="addr-form-row addr-estado">
                                    <label htmlFor="addr-estado">Estado <span className="req">*</span></label>
                                    <select id="addr-estado" {...register("estado")}>
                                        {ESTADOS_BR.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
                                    </select>
                                    {errors.estado && <span className="text-red-400 text-sm">{errors.estado.message}</span>}
                                </div>

                                <div className="addr-form-actions">
                                    {/* <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button> */}
                                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                                        {isSubmitting ? <><span className="btn-spinner" /> Salvando...</> : "Salvar endereço"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}