"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/client";
import type { User } from "@supabase/supabase-js";

import { Sun, UserIcon, Box, MapPin, LockIcon, LogOut } from "lucide-react"
import { AddressesTab } from "../../components/addressesTab";
import { OrdersTab } from "../../components/ordersTab";
import { AccountTab } from "../../components/accountTab";
import { PasswordTab } from "../../components/passwordTab";

type TabId = "account" | "orders" | "addresses" | "password";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "account", label: "Minha conta", icon: <UserIcon /> },
    { id: "orders", label: "Meus pedidos", icon: <Box /> },
    { id: "addresses", label: "Endereços", icon: <MapPin /> },
    { id: "password", label: "Alterar senha", icon: <LockIcon /> },
];

export default function SettingsPage() {
    const supabase = createClient();
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabId>("account");

    const router = useRouter();

    useEffect(() => {
        async function init() {
            const { data: { session } } = await supabase.auth.getSession();
            setUser(session?.user ?? null);
            setToken(session?.access_token ?? null);
            setAuthLoading(false);

            if (!session?.user || !session?.access_token) {
                router.push("/login");
            }
        }
        init();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setToken(session?.access_token ?? null);
            if (!session?.user || !session?.access_token) {
                router.push("/login");
            }
        });

        return () => subscription.unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router]);

    if (authLoading || !user || !token) {
        return (
            <div className="settings-page">
                {/* O usuário será redirecionado automaticamente, mantemos a tela vazia ou skeleton enquanto carrega/redireciona */}
            </div>
        );
    }

    return (
        <div className="settings-page">
            {/* Background */}
            <div className="auth-bg" style={{ position: "fixed" }}>
                <div className="auth-bg-orb auth-bg-orb-1" style={{ opacity: 0.07 }} />
                <div className="auth-bg-orb auth-bg-orb-2" style={{ opacity: 0.07 }} />
                <div className="auth-bg-grid" />
            </div>

            <div className="settings-inner">
                {/* Cabeçalho do painel */}
                <header className="settings-header">
                    <div className="settings-header-brand">
                        <div className="auth-logo-icon" style={{ width: 36, height: 36 }}>
                            <Sun />
                        </div>
                        <div>
                            <h1>Painel do Cliente</h1>
                            <span>Potiguar Energia Solar</span>
                        </div>
                    </div>
                    <div className="settings-header-user">
                        <div className="avatar-circle avatar-sm">
                            {(user.user_metadata?.full_name ?? user.email ?? "?")[0].toUpperCase()}
                        </div>
                        <span>{user.user_metadata?.full_name ?? user.email}</span>
                    </div>
                </header>

                {/* Layout com sidebar + conteúdo */}
                <div className="settings-layout">
                    {/* Sidebar de navegação */}
                    <nav className="settings-nav">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                className={`settings-nav-item ${activeTab === tab.id ? "active" : ""}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <span className="nav-icon">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}

                        <div className="settings-nav-divider" />

                        <button
                            className="settings-nav-item nav-danger"
                            onClick={async () => { await supabase.auth.signOut(); window.location.href = "/login"; }}
                        >
                            <span className="nav-icon">
                                <LogOut />
                            </span>
                            Sair da conta
                        </button>
                    </nav>

                    {/* Conteúdo da aba ativa */}
                    <main className="settings-content">
                        {activeTab === "account" && <AccountTab user={user} token={token} />}
                        {activeTab === "orders" && <OrdersTab token={token} />}
                        {activeTab === "addresses" && <AddressesTab token={token} />}
                        {activeTab === "password" && <PasswordTab user={user} token={token} />}
                    </main>
                </div>
            </div>
        </div>
    );
}
