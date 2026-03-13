"use client";

import React from 'react';
import { HexColorPicker } from 'react-colorful';
import { useFormContext, Controller } from 'react-hook-form';
import * as Icons from '@tabler/icons-react';
import { IconSearch, IconSparkles, IconCheck, IconChevronRight } from '@tabler/icons-react';

interface FormFieldProps {
    id: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    type?: string;
    icon?: string;
    grid?: number;
    hasAiSuggestions?: boolean;
    options?: {
        value: string;
        label: string;
        description?: string;
        image?: string;
        icon?: string;
    }[];
}

const IconLoader = ({ name, className }: { name: string; className?: string }) => {
    const IconComponent = (Icons as any)[name] || Icons.IconHelp;
    return <IconComponent className={className} />;
};

export const TextField = ({ id, label, required, placeholder, icon, hasAiSuggestions }: FormFieldProps) => {
    const { register, formState: { errors } } = useFormContext();

    // Check if it's a header/group label only
    if (!placeholder && !required && id.includes('_header')) {
        return (
            <div className="flex items-center gap-3 pt-6 pb-2 border-t border-zinc-900/50 mt-4 first:mt-0 first:pt-0 first:border-0">
                {icon && <IconLoader name={icon} className="h-5 w-5 text-zinc-500" />}
                <h3 className="text-lg font-bold text-white tracking-tight">{label}</h3>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label htmlFor={id} className="block text-sm font-medium text-zinc-400 dark:text-zinc-500">
                    {label}
                </label>
                {hasAiSuggestions && (
                    <button
                        type="button"
                        className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all"
                    >
                        <IconSparkles size={14} />
                        Sugestões do Vision AI
                    </button>
                )}
            </div>
            <div className="relative group">
                {icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-400 transition-colors">
                        <IconLoader name={icon} className="h-5 w-5" />
                    </div>
                )}
                <input
                    {...register(id, { required })}
                    type="text"
                    id={id}
                    placeholder={placeholder}
                    className={`w-full rounded-xl border border-zinc-800 bg-zinc-900/30 ${icon ? 'pl-12' : 'px-4'} py-3.5 text-zinc-100 transition-all focus:border-blue-500 focus:bg-zinc-900/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 placeholder:text-zinc-700`}
                />
            </div>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Este campo é obrigatório</p>
            )}
            {id === 'store_name' && (
                <div className="flex items-center justify-between mt-2">
                    <button type="button" className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors">
                        <Icons.IconWorld size={14} />
                        Verificar disponibilidade de domínio
                    </button>
                </div>
            )}
        </div>
    );
};

export const TextAreaField = ({ id, label, required, placeholder, icon }: FormFieldProps) => {
    const { register, formState: { errors } } = useFormContext();
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="block text-sm font-medium text-zinc-400 dark:text-zinc-500">
                {label}
            </label>
            <div className="relative group">
                {icon && (
                    <div className="absolute left-4 top-4 text-zinc-500 group-focus-within:text-blue-400 transition-colors">
                        <IconLoader name={icon} className="h-5 w-5" />
                    </div>
                )}
                <textarea
                    {...register(id, { required })}
                    id={id}
                    rows={4}
                    placeholder={placeholder}
                    className={`w-full rounded-xl border border-zinc-800 bg-zinc-900/30 ${icon ? 'pl-12' : 'px-4'} py-3.5 text-zinc-100 transition-all focus:border-blue-500 focus:bg-zinc-900/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 placeholder:text-zinc-700`}
                />
            </div>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Este campo é obrigatório</p>
            )}
        </div>
    );
};

export const RadioField = ({ id, label, required, options, grid = 1 }: FormFieldProps) => {
    const { register, watch, formState: { errors } } = useFormContext();
    const selectedValue = watch(id);

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-400 dark:text-zinc-500">
                {label}
            </label>
            <div className={`grid gap-3 sm:grid-cols-${grid === 1 ? '1' : grid}`}>
                {options?.map((option) => (
                    <label
                        key={option.value}
                        className={`relative flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all group ${selectedValue === option.value
                            ? 'border-blue-500 bg-blue-500/5 text-white shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                            : 'border-zinc-800 bg-zinc-900/20 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/40'
                            }`}
                    >
                        <input
                            {...register(id, { required })}
                            type="radio"
                            value={option.value}
                            className="sr-only"
                        />
                        <div className="flex items-center gap-4">
                            {option.icon && (
                                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${selectedValue === option.value ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-800/50 text-zinc-500 group-hover:text-zinc-300'} transition-colors`}>
                                    <IconLoader name={option.icon} className="h-5 w-5" />
                                </div>
                            )}
                            <div>
                                <span className={`block font-semibold ${selectedValue === option.value ? 'text-white' : 'text-zinc-300 group-hover:text-white'} transition-colors`}>
                                    {option.label}
                                </span>
                                {option.description && (
                                    <span className="text-xs text-zinc-500">{option.description}</span>
                                )}
                            </div>
                        </div>
                        <div className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all ${selectedValue === option.value ? 'border-blue-500 bg-blue-500' : 'border-zinc-700'}`}>
                            {selectedValue === option.value && <IconCheck size={12} className="text-white" strokeWidth={3} />}
                        </div>
                    </label>
                ))}
            </div>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Selecione uma opção</p>
            )}
        </div>
    );
};

export const GridSelectField = ({ id, label, required, options }: FormFieldProps) => {
    const { register, watch, formState: { errors } } = useFormContext();
    const selectedValue = watch(id);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Icons.IconCreditCard className="h-5 w-5 text-zinc-500" />
                <label className="block text-sm font-bold text-white uppercase tracking-wider">
                    {label}
                </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {options?.map((option) => (
                    <label
                        key={option.value}
                        className={`relative flex cursor-pointer items-center justify-center rounded-xl border py-6 px-4 transition-all group ${selectedValue === option.value
                            ? 'border-blue-500 bg-blue-500/10 text-white shadow-[0_0_20px_rgba(59,130,246,0.15)]'
                            : 'border-zinc-800 bg-zinc-900/30 text-zinc-500 hover:border-zinc-700 hover:bg-zinc-900/50'
                            }`}
                    >
                        <input
                            {...register(id, { required })}
                            type="radio"
                            value={option.value}
                            className="sr-only"
                        />
                        <span className={`text-sm font-black tracking-widest ${selectedValue === option.value ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-300'} transition-colors`}>
                            {option.label}
                        </span>
                    </label>
                ))}
            </div>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Escolha um gateway</p>
            )}
        </div>
    );
};

export const ImageRadioField = ({ id, label, required, options }: FormFieldProps) => {
    const { register, watch, formState: { errors } } = useFormContext();
    const selectedValue = watch(id);

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-400 dark:text-zinc-500 text-center">
                {label}
            </label>
            <div className="grid gap-6 sm:grid-cols-2">
                {options?.map((option) => (
                    <label
                        key={option.value}
                        className={`relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition-all group aspect-[4/5] ${selectedValue === option.value
                            ? 'border-blue-500 ring-4 ring-blue-500/10'
                            : 'border-zinc-800 hover:border-zinc-700'
                            }`}
                    >
                        <input
                            {...register(id, { required })}
                            type="radio"
                            value={option.value}
                            className="sr-only"
                        />
                        <img
                            src={option.image}
                            alt={option.label}
                            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${selectedValue === option.value ? 'opacity-100' : 'opacity-60 grayscale group-hover:opacity-80 group-hover:grayscale-0'}`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6 text-center">
                            <span className="block text-lg font-bold text-white mb-1">{option.label}</span>
                            <span className="text-xs text-zinc-400">{option.description}</span>
                        </div>
                        {selectedValue === option.value && (
                            <div className="absolute top-4 right-4 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg shadow-blue-500/20">
                                <IconCheck size={16} strokeWidth={3} />
                            </div>
                        )}
                    </label>
                ))}
            </div>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1 text-center">Selecione uma opção</p>
            )}
        </div>
    );
};

export const TagSelectField = ({ id, label, required, options }: FormFieldProps) => {
    const { setValue, watch, formState: { errors } } = useFormContext();
    const selectedValue = watch(id);

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-400 dark:text-zinc-500">
                {label}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {options?.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => setValue(id, option.value)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all border ${selectedValue === option.value
                            ? 'bg-zinc-800 border-zinc-600 text-white'
                            : 'bg-zinc-900/30 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:bg-zinc-900/50'
                            }`}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Selecione uma opção</p>
            )}
        </div>
    );
};

export const ColorField = ({ id, label, required }: FormFieldProps) => {
    const { control, formState: { errors } } = useFormContext();
    const [showPicker, setShowPicker] = React.useState(false);

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-400 dark:text-zinc-500">
                {label}
            </label>
            <Controller
                control={control}
                name={id}
                rules={{ required }}
                defaultValue="#3b82f6"
                render={({ field: { value, onChange } }) => (
                    <div className="relative">
                        <div className="flex flex-col gap-3">
                            <button
                                type="button"
                                title="Abrir selecionador de cores"
                                onClick={() => setShowPicker(!showPicker)}
                                className="h-20 w-full rounded-xl border border-zinc-800 shadow-[0_4px_10px_rgba(0,0,0,0.3)] transition-transform active:scale-[0.98]"
                                style={{ backgroundColor: value }}
                            />
                            <div className="relative group">
                                <Icons.IconColorPicker className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-400 transition-colors h-5 w-5" />
                                <input
                                    type="text"
                                    value={value}
                                    onChange={(e) => onChange(e.target.value)}
                                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 pl-12 py-3.5 font-mono text-zinc-100 uppercase focus:border-blue-500 focus:outline-none focus:bg-zinc-900/60 placeholder:text-zinc-700"
                                    placeholder="#000000"
                                />
                            </div>
                        </div>
                        {showPicker && (
                            <div className="absolute left-0 z-50 mt-2 w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl backdrop-blur-md">
                                <HexColorPicker
                                    color={value}
                                    onChange={onChange}
                                    style={{ width: '100%', height: '200px' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPicker(false)}
                                    className="mt-6 w-full rounded-xl bg-blue-600 py-3 text-sm font-black text-white hover:bg-blue-500 transition-all shadow-[0_10px_20px_rgba(59,130,246,0.2)] active:scale-95"
                                >
                                    CONFIRMAR COR
                                </button>
                            </div>
                        )}
                    </div>
                )}
            />
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Este campo é obrigatório</p>
            )}
        </div>
    );
};

export const SuggestionCardsField = ({ id, label, options }: FormFieldProps) => {
    const { setValue, watch } = useFormContext();
    const currentName = watch('store_name');

    // Simulate dynamic suggestions based on name
    const [suggestions, setSuggestions] = React.useState(options || []);

    React.useEffect(() => {
        if (currentName && currentName.length > 2) {
            // In a real app, this would be an API call
            const newSuggestions = [
                { label: `${currentName} Premium`, description: `"A versão definitiva da sua marca: elegância e exclusividade para o mercado de luxo."` },
                { label: `Studio ${currentName}`, description: `"Onde a criatividade encontra a funcionalidade: produtos artesanais com um toque moderno."` },
                { label: `${currentName} Co.`, description: `"Tradição e inovação unidas: o destino certo para quem busca qualidade incomparável."` }
            ];
            setSuggestions(newSuggestions);
        }
    }, [currentName]);

    return (
        <div className="space-y-4 pt-4">
            <div className="space-y-3">
                {suggestions.map((option, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => setValue('store_name', option.label)}
                        className="relative w-full text-left rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 transition-all hover:border-blue-500 hover:bg-zinc-900/50 group active:scale-[0.99]"
                    >
                        <h4 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{option.label}</h4>
                        <p className="text-sm italic text-zinc-500 leading-relaxed font-serif group-hover:text-zinc-400">
                            {option.description}
                        </p>
                        <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                            <IconCheck size={20} className="text-blue-500" />
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export const StorePreviewField = ({ label }: FormFieldProps) => {
    const { watch } = useFormContext();
    const primaryColor = watch('primary_color') || '#3b82f6';
    const accentColor = watch('accent_color') || '#3b82f6';

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-zinc-400 dark:text-zinc-500">
                {label}
            </label>
            <div className="relative mt-2 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl aspect-[4/3] sm:aspect-auto sm:h-[400px]">
                {/* Header Simulado */}
                <div className="flex h-12 items-center justify-between border-b border-zinc-900 bg-zinc-950 px-4" style={{ backgroundColor: primaryColor }}>
                    <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded bg-white/20" />
                        <div className="h-2 w-24 rounded bg-white/20" />
                    </div>
                    <div className="flex items-center gap-2">
                        <IconSearch size={16} className="text-white/60" />
                        <Icons.IconHeart size={16} className="text-white/60" />
                        <Icons.IconShoppingBag size={16} className="text-white/60" />
                    </div>
                </div>
                {/* Banner Simulado */}
                <div className="mx-4 mt-4 h-40 rounded-xl bg-zinc-900/50 flex items-center justify-center border border-dashed border-zinc-800">
                    <p className="text-xs font-medium text-zinc-600 uppercase tracking-widest">Banner Promocional</p>
                </div>
                {/* Grid de Produtos Simulado */}
                <div className="grid grid-cols-3 gap-3 p-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="space-y-2">
                            <div className="aspect-square rounded-xl bg-zinc-900/50 border border-zinc-800" />
                            <div className="flex items-center gap-1">
                                <Icons.IconStarFilled size={8} className="text-yellow-500" />
                                <div className="h-1 w-2 rounded bg-zinc-800" />
                            </div>
                            <div className="h-1.5 w-full rounded bg-zinc-800" />
                            <div className="h-2 w-12 rounded bg-zinc-900" />
                        </div>
                    ))}
                </div>
                {/* Footer Info Simulado */}
                <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-blue-500/5 border border-blue-500/20 p-4">
                    <div className="flex items-start gap-3">
                        <Icons.IconInfoCircle size={14} className="text-blue-400" />
                        <div>
                            <p className="text-[10px] font-bold text-white uppercase mb-0.5">Fundo sempre branco</p>
                            <p className="text-[9px] text-zinc-400">Mantemos o fundo branco para garantir a melhor visibilidade dos produtos.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const CheckboxField = ({ id, label, required }: FormFieldProps) => {
    const { register, formState: { errors } } = useFormContext();
    return (
        <div className="space-y-4 pt-4">
            <label className="flex items-start gap-4 cursor-pointer group">
                <div className="relative flex items-center mt-1">
                    <input
                        {...register(id, { required })}
                        type="checkbox"
                        className="peer h-6 w-6 rounded-lg border-zinc-800 bg-zinc-900 text-blue-600 transition-all focus:ring-blue-500/50 focus:ring-offset-0"
                    />
                    <IconCheck className="absolute left-1 top-1 h-4 w-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" strokeWidth={4} />
                </div>
                <span className="text-xs font-medium text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">
                    {label}
                </span>
            </label>
            {errors[id] && (
                <p className="text-xs text-red-500 mt-1">Você deve aceitar para continuar</p>
            )}
        </div>
    );
};
