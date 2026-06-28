export function currencyBRL(value: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(value);
}

export function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function formatPhone(value: string) {
    const cleaned = value.replace(/\D/g, ''); // Remove tudo que não é número

    if (cleaned.length === 11) {
        // Formato celular: (84) 99999-9999
        return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (cleaned.length === 10) {
        // Formato fixo/celular antigo: (84) 9999-9999
        return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }

    // Retorna o original se não se encaixar em nenhum formato
    return value;
}