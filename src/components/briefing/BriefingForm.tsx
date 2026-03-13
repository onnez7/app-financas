"use client";

import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { BriefingStep } from '@/lib/briefing-templates';
import {
    TextField,
    TextAreaField,
    RadioField,
    ImageRadioField,
    TagSelectField,
    ColorField,
    SuggestionCardsField,
    StorePreviewField,
    CheckboxField,
    GridSelectField
} from './BriefingFields';
import { IconChevronLeft, IconChevronRight, IconCheck } from '@tabler/icons-react';

interface BriefingFormProps {
    steps: BriefingStep[];
    token: string;
    initialData?: any;
    onSubmit: (data: any) => Promise<void>;
    onSaveDraft: (data: any) => Promise<void>;
}

export const BriefingForm = ({ steps, token, initialData, onSubmit, onSaveDraft }: BriefingFormProps) => {
    const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const currentStep = steps[currentStepIndex];

    const methods = useForm({
        defaultValues: initialData || {},
    });

    const { handleSubmit, trigger, watch } = methods;

    // Auto-save draft logic
    const formData = watch();
    const clientName = watch('client_name') || 'Roni';

    React.useEffect(() => {
        const timer = setTimeout(() => {
            onSaveDraft(formData);
        }, 5000); // Auto-save every 5 seconds of inactivity
        return () => clearTimeout(timer);
    }, [formData, onSaveDraft]);

    const nextStep = async () => {
        const fieldsToValidate = currentStep.fields.map(f => f.id);
        const isValid = await trigger(fieldsToValidate as any);

        if (isValid && currentStepIndex < steps.length - 1) {
            setCurrentStepIndex(currentStepIndex + 1);
            window.scrollTo(0, 0);
        }
    };

    const prevStep = () => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex(currentStepIndex - 1);
            window.scrollTo(0, 0);
        }
    };

    const onFormSubmit = async (data: any) => {
        setIsSubmitting(true);
        try {
            await onSubmit(data);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderField = (field: any) => {
        switch (field.type) {
            case 'text':
                return <TextField key={field.id} {...field} />;
            case 'textarea':
                return <TextAreaField key={field.id} {...field} />;
            case 'radio':
                return <RadioField key={field.id} {...field} />;
            case 'image-radio':
                return <ImageRadioField key={field.id} {...field} />;
            case 'tag-select':
                return <TagSelectField key={field.id} {...field} />;
            case 'color':
                return <ColorField key={field.id} {...field} />;
            case 'suggestion-cards':
                return <SuggestionCardsField key={field.id} {...field} />;
            case 'store-preview':
                return <StorePreviewField key={field.id} {...field} />;
            case 'checkbox':
                return <CheckboxField key={field.id} {...field} />;
            case 'grid-select':
                return <GridSelectField key={field.id} {...field} />;
            default:
                return null;
        }
    };

    const progress = ((currentStepIndex + 1) / steps.length) * 100;

    // Substituir {client_name} no título se necessário
    const stepTitle = currentStep.title.replace('Roni', clientName);

    return (
        <div className="mx-auto w-full max-w-2xl py-8 px-4">
            <div className="relative overflow-hidden rounded-[2.5rem] border border-zinc-800/50 bg-[#020617] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] backdrop-blur-3xl">
                {/* Thin Progress Bar at the top of the card */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-zinc-900">
                    <div
                        className="h-full bg-blue-600 transition-all duration-700 ease-in-out shadow-[0_0_15px_rgba(37,99,235,0.6)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="p-8 sm:p-14">
                    <div className="mb-12 text-center">
                        <h1 className="text-3xl font-black text-white sm:text-4xl tracking-tighter leading-tight drop-shadow-sm">
                            {stepTitle}
                        </h1>
                        {currentStep.description && (
                            <p className="mt-5 text-sm font-medium text-zinc-500 leading-relaxed max-w-md mx-auto">
                                {currentStep.description}
                            </p>
                        )}
                    </div>

                    <FormProvider {...methods}>
                        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-10">
                            <div className="space-y-8 min-h-[350px]">
                                {currentStep.fields.map(renderField)}
                            </div>

                            <div className="mt-14 flex items-center justify-between gap-4 pt-10 border-t border-zinc-900/50">
                                <button
                                    type="button"
                                    onClick={prevStep}
                                    style={{ visibility: currentStepIndex === 0 ? 'hidden' : 'visible' }}
                                    className="group flex items-center gap-2 rounded-xl px-6 py-4 text-xs font-black uppercase tracking-widest text-zinc-500 transition-all hover:bg-zinc-900 hover:text-white active:scale-95"
                                >
                                    <IconChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                                    Voltar
                                </button>

                                {currentStepIndex === steps.length - 1 ? (
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex items-center gap-3 rounded-2xl bg-blue-600 px-10 py-4 text-sm font-black text-white shadow-[0_15px_30px_rgba(37,99,235,0.3)] transition-all hover:bg-blue-500 hover:scale-[1.02] active:scale-95 disabled:opacity-50"
                                    >
                                        {isSubmitting ? (
                                            'ENVIANDO...'
                                        ) : (
                                            <>
                                                FINALIZAR BRIEFING
                                                <IconCheck className="h-5 w-5" strokeWidth={3} />
                                            </>
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={nextStep}
                                        className="group flex items-center gap-3 rounded-2xl bg-blue-600 px-10 py-4 text-sm font-black text-white shadow-[0_15px_30px_rgba(37,99,235,0.3)] transition-all hover:bg-blue-500 hover:scale-[1.02] active:scale-95"
                                    >
                                        CONTINUAR
                                        <IconChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" strokeWidth={3} />
                                    </button>
                                )}
                            </div>
                        </form>
                    </FormProvider>
                </div>
            </div>
        </div>
    );
};
