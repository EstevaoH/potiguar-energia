"use client";

import { Order, OrderDetail } from "@/types/Order";
import { PaymentInfo } from "@/types/Payment";
import { currencyBRL, formatDate } from "@/utils/utils";
import { Box, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PanelError, PanelLoading } from "./skeletons";



const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";


const STATUS_META: Record<string, { label: string; color: string }> = {
    pending: { label: "Pendente", color: "badge-warning" },
    processing: { label: "Processando", color: "badge-info" },
    shipped: { label: "Enviado", color: "badge-success" },
    delivered: { label: "Entregue", color: "badge-success" },
    canceled: { label: "Cancelado", color: "badge-danger" },
};

export function OrdersTab({ token }: { token: string }) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selected, setSelected] = useState<{ order: OrderDetail; payment: PaymentInfo | null } | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => {
        async function load() {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/api/customer/orders`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) throw new Error("Erro ao carregar pedidos.");
                setOrders(await res.json());
            } catch (e: unknown) {
                setError(e instanceof Error ? e.message : "Erro desconhecido.");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [token]);

    async function openOrder(orderId: string) {
        setDetailLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/customer/orders/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Pedido não encontrado.");
            const json = await res.json();
            setSelected({ order: json.order, payment: json.payment });
        } catch {
            // silencioso — mantém o modal fechado
        } finally {
            setDetailLoading(false);
        }
    }

    if (loading) return <PanelLoading label="Carregando pedidos..." />;
    if (error) return <PanelError message={error} />;

    return (
        <div className="panel-section">
            <div className="panel-section-header">
                <div className="panel-section-icon">
                    <Box />
                </div>
                <div>
                    <h3>Meus pedidos</h3>
                    <p>{orders.length} pedido{orders.length !== 1 ? "s" : ""} encontrado{orders.length !== 1 ? "s" : ""}</p>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="empty-state">
                    <Box size={40} />
                    <p>Você ainda não fez nenhum pedido.</p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => {
                        const badge = STATUS_META[order.status] ?? { label: order.status, color: "badge-warning" };
                        return (
                            <button
                                key={order.id}
                                className="order-card"
                                onClick={() => openOrder(order.id)}
                                disabled={detailLoading}
                            >
                                <div className="order-card-top">
                                    <span className="order-id">#{order.id.slice(0, 8).toUpperCase()}</span>
                                    <span className={`badge ${badge.color}`}>{badge.label}</span>
                                </div>
                                <div className="order-card-bottom">
                                    <span className="order-date">{formatDate(order.created_at)}</span>
                                    <span className="order-method">{order.payment_method}</span>
                                    <span className="order-total">{currencyBRL(order.total_order)}</span>
                                </div>
                                <div className="order-card-arrow">
                                    <ChevronRight />
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Modal de detalhes */}
            {selected && (
                <div className="modal-overlay" onClick={() => setSelected(null)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <h4>Pedido #{selected.order.id.slice(0, 8).toUpperCase()}</h4>
                                <span className={`badge ${STATUS_META[selected.order.status]?.color ?? "badge-warning"}`}>
                                    {selected.order.status}
                                </span>
                            </div>
                            <button className="modal-close" onClick={() => setSelected(null)}>
                                <X />
                            </button>
                        </div>

                        <div className="modal-body">
                            {/* Itens */}
                            <section className="modal-section">
                                <h5>Itens do pedido</h5>
                                {selected.order.order_items.map((item) => (
                                    <div key={item.id} className="order-item-row">
                                        <div className="order-item-thumb">
                                            {item.product.images?.[0] ? (
                                                <img src={item.product.images[0]} alt={item.product.name} />
                                            ) : (
                                                <div className="order-item-thumb-placeholder"><Box /></div>
                                            )}
                                        </div>
                                        <div className="order-item-info">
                                            <span className="order-item-name">{item.product.name}</span>
                                            <span className="order-item-qty">Qtd: {item.quantity} × {currencyBRL(item.unit_price)}</span>
                                        </div>
                                        <span className="order-item-total">{currencyBRL(item.total_price)}</span>
                                    </div>
                                ))}
                            </section>

                            {/* Totais */}
                            <section className="modal-section">
                                <h5>Resumo financeiro</h5>
                                <dl className="totals-list">
                                    <div><dt>Produtos</dt><dd>{currencyBRL(selected.order.total_products)}</dd></div>
                                    <div><dt>Frete</dt><dd>{currencyBRL(selected.order.total_freight)}</dd></div>
                                    <div className="total-bold"><dt>Total</dt><dd>{currencyBRL(selected.order.total_order)}</dd></div>
                                </dl>
                            </section>

                            {/* Pagamento */}
                            {selected.payment && (
                                <section className="modal-section">
                                    <h5>Dados de pagamento</h5>
                                    {selected.payment.pix_copy_paste && (
                                        <div className="pix-box">
                                            <span className="pix-label">Pix Copia e Cola</span>
                                            <code className="pix-code">{selected.payment.pix_copy_paste}</code>
                                            {selected.payment.pix_expires_at && (
                                                <span className="pix-expiry">
                                                    Expira em {formatDate(selected.payment.pix_expires_at)}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                    {selected.payment.pdf_boleto_url && (
                                        <a
                                            href={selected.payment.pdf_boleto_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn-secondary"
                                        >
                                            Baixar Boleto PDF
                                        </a>
                                    )}
                                </section>
                            )}

                            {/* Endereços */}
                            <div className="addresses-grid">
                                <section className="modal-section">
                                    <h5>Endereço de cobrança</h5>
                                    <AddressBlock addr={selected.order.billing_address} />
                                </section>
                                <section className="modal-section">
                                    <h5>Endereço de entrega</h5>
                                    <AddressBlock addr={selected.order.delivery_address} />
                                </section>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function AddressBlock({ addr }: { addr: Record<string, string> }) {
    return (
        <address className="address-block">
            <span>{addr.logradouro}, {addr.numero}</span>
            {addr.complemento && <span>{addr.complemento}</span>}
            <span>{addr.bairro}</span>
            <span>{addr.cidade} — {addr.estado}</span>
            <span>CEP {addr.cep}</span>
        </address>
    );
}