import { AlertCircle } from 'lucide-react';

export function PanelLoading({ label }: { label: string }) {
    return (
        <div className="panel-loading">
            <span className="panel-spinner" />
            <span>{label}</span>
        </div>
    );
}

export function PanelError({ message }: { message: string }) {
    return (
        <div className="auth-error" role="alert" style={{ marginTop: "1.5rem" }}>
            <AlertCircle /> {message}
        </div>
    );
}
