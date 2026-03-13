"use client";

import React from 'react';
import { BriefingForm } from '@/components/briefing/BriefingForm';
import { ecommerceBriefingTemplate } from '@/lib/briefing-templates';
import { IconCheck, IconRocket } from '@tabler/icons-react';

export default function BriefingPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = React.use(params);
    const [loading, setLoading] = React.useState(true);
    const [briefing, setBriefing] = React.useState<any>(null);
    const [submitted, setSubmitted] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        async function fetchBriefing() {
            try {
                const response = await fetch(`/api/briefing/${token}`);
                if (!response.ok) {
                    throw new Error('Briefing não encontrado ou link expirado.');
                }
                const data = await response.json();

                if (data.status === 'completed') {
                    setSubmitted(true);
                } else {
                    setBriefing(data);
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchBriefing();
    }, [token]);

    const handleSubmit = async (responses: any) => {
        try {
            const response = await fetch(`/api/briefing/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ responses }),
            });

            if (response.ok) {
                setSubmitted(true);
                window.scrollTo(0, 0);
            } else {
                alert('Erro ao enviar briefing. Tente novamente.');
            }
        } catch (err) {
            console.error(err);
            alert('Erro ao enviar briefing.');
        }
    };

    const handleSaveDraft = async (responses: any) => {
        try {
            await fetch(`/api/briefing/${token}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ responses }),
            });
        } catch (err) {
            console.error('Erro ao salvar rascunho:', err);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Ops! Algo deu errado.</h1>
                    <p className="mt-2 text-zinc-500 dark:text-zinc-400">{error}</p>
                </div>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
                <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                        <IconCheck className="h-8 w-8" />
                    </div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Briefing Recebido!</h1>
                    <p className="mt-3 text-zinc-500 dark:text-zinc-400">
                        Muito obrigado por preencher as informações. Nossa equipe já foi notificada e em breve entraremos em contato para dar os próximos passos no seu projeto.
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                        <IconRocket className="h-5 w-5" />
                        <span>Vamos construir algo incrível!</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
            <header className="border-b border-zinc-200 bg-white/80 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">V</div>
                        <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">VISION</span>
                    </div>
                    <div className="text-xs font-medium text-zinc-500 bg-zinc-100 px-2 py-1 rounded dark:bg-zinc-800 dark:text-zinc-400">
                        Link Seguro
                    </div>
                </div>
            </header>

            <main>
                <BriefingForm
                    steps={ecommerceBriefingTemplate}
                    token={token}
                    initialData={briefing?.data}
                    onSubmit={handleSubmit}
                    onSaveDraft={handleSaveDraft}
                />
            </main>

            <footer className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
                <p>© {new Date().getFullYear()} Vision Agência Digital. Todos os direitos reservados.</p>
            </footer>
        </div>
    );
}
