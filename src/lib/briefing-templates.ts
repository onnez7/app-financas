// Template de briefing para E-commerce baseado no design do Figma

export interface BriefingField {
    id: string;
    label: string;
    type:
    | 'text'
    | 'email'
    | 'tel'
    | 'url'
    | 'textarea'
    | 'radio'
    | 'checkbox'
    | 'color'
    | 'tag-select'
    | 'suggestion-cards'
    | 'store-preview'
    | 'image-radio'
    | 'grid-select';
    placeholder?: string;
    required?: boolean;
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
    validation?: {
        pattern?: string;
        minLength?: number;
        maxLength?: number;
    };
}

export interface BriefingStep {
    id: string;
    title: string;
    description?: string;
    fields: BriefingField[];
}

export const ecommerceBriefingTemplate: BriefingStep[] = [
    {
        id: 'step-1',
        title: 'Pronto para construir sua próxima marca de sucesso?',
        description: 'Por favor, preencha todas as informações cuidadosamente, pois elas serão usadas para criar sua loja.',
        fields: [
            { id: 'client_name', type: 'text', label: 'Qual é seu nome completo?', placeholder: 'Digite seu nome completo', icon: 'User', required: true },
            { id: 'client_email', type: 'text', label: 'Qual é o seu e-mail de compra?', placeholder: 'Digite seu e-mail', icon: 'Mail', required: true },
            { id: 'client_whatsapp', type: 'text', label: 'Qual é o seu WhatsApp?', placeholder: 'Digite seu Whatsapp', icon: 'Phone', required: true },
        ],
    },
    {
        id: 'step-2',
        title: 'Roni, vamos entender mais sobre seu negócio!',
        description: 'Vamos criar uma loja eficiente que se conecta com seu público-alvo e converte visitantes em vendas.',
        fields: [
            {
                id: 'store_focus',
                type: 'radio',
                label: 'Foco da Loja',
                options: [
                    { label: 'Loja Genérica', value: 'generica', icon: 'Store' },
                    { label: 'Loja Nichado', value: 'nichado', icon: 'Target' }
                ],
                required: true
            },
            {
                id: 'store_theme',
                type: 'radio',
                label: 'Qual tema irá utilizar?',
                options: [
                    { label: 'Loja Genérica', value: 'generica', icon: 'Store' },
                    { label: 'Loja Nichado', value: 'nichado', icon: 'Target' }
                ],
                required: true
            },
            { id: 'reference_store', type: 'text', label: 'Possui alguma loja de referência? (Opcional)', placeholder: 'https://www.exemplo.com', icon: 'Link' },
            { id: 'products_to_sell', type: 'textarea', label: 'Quais produtos você vai vender?', placeholder: 'Descreva seus principais produtos', icon: 'Package', required: true },
            { id: 'target_audience', type: 'textarea', label: 'Quem é seu público-alvo?', placeholder: 'Descreva seus público-alvo ideal', icon: 'Users', required: true },
            {
                id: 'store_language',
                type: 'radio',
                label: 'Qual será o idioma da sua loja?',
                grid: 2,
                options: [
                    { label: 'Português', value: 'pt', icon: 'World' },
                    { label: 'Espanhol', value: 'es', icon: 'World' },
                    { label: 'Inglês', value: 'en', icon: 'World' },
                    { label: 'Outro', value: 'other', icon: 'World' }
                ],
                required: true
            },
            {
                id: 'brand_personality',
                type: 'tag-select',
                label: 'Personalidade da Marca',
                options: [
                    { label: 'Moderna', value: 'moderna' },
                    { label: 'Leve', value: 'leve' },
                    { label: 'Casual', value: 'casual' },
                    { label: 'Séria', value: 'seria' },
                    { label: 'Pesada', value: 'pesada' },
                    { label: 'Elegante', value: 'elegante' },
                    { label: 'Minimalista', value: 'minimalista' },
                    { label: 'Tradicional', value: 'tradicional' },
                    { label: 'Popular', value: 'popular' },
                    { label: 'Sofisticada', value: 'sofisticada' }
                ],
                required: true
            },
        ],
    },
    {
        id: 'step-3',
        title: 'Nome da Loja',
        description: 'Escolha um nome marcante para sua loja ou use nossas sugestões da Vision AI.',
        fields: [
            { id: 'store_name', type: 'text', label: 'Qual é o nome da sua loja?', placeholder: 'Digite o nome da sua loja', icon: 'Store', required: true, hasAiSuggestions: true },
            {
                id: 'store_name_suggestions',
                type: 'suggestion-cards',
                label: 'Sugestões do Vision AI',
                options: [
                    { label: 'MidLife Marvels', description: '"Descubra o extraordinário na sua melhor fase: produtos versáteis para quem tem entre 30 e 55 anos."' },
                    { label: 'Pure Essence', description: '"A pureza que sua pele merece: cosméticos naturais e orgânicos para um brilho radiante."' },
                    { label: 'Urban Edge', description: '"Estilo que define sua atitude: moda urbana e contemporânea para quem não tem medo de se destacar."' }
                ]
            },
        ],
    },
    {
        id: 'step-4',
        title: 'Cores da Marca',
        description: 'Defina a identidade visual da sua loja. Escolha cores que transmitam a sensação correta.',
        fields: [
            { id: 'primary_color', type: 'color', label: 'Cor Primária', required: true },
            { id: 'accent_color', type: 'color', label: 'Cor de Destaque', required: true },
            { id: 'store_preview', type: 'store-preview', label: 'Prévia da Loja' }
        ],
    },
    {
        id: 'step-5',
        title: 'Humanize sua Marca',
        description: 'Escolha como você gostaria de representar sua marca para criar uma conexão mais forte com seu público.',
        fields: [
            {
                id: 'brand_humanization',
                type: 'image-radio',
                label: 'Tipo de Representação',
                options: [
                    { label: 'Mascote 3D', value: 'mascote', description: 'Ideal para lojas genéricas', image: '/images/briefing/mascote.png' },
                    { label: 'Modelo', value: 'modelo', description: 'Ideal para lojas nichadas', image: '/images/briefing/modelo.png' }
                ],
                required: true
            },
        ],
    },
    {
        id: 'step-6',
        title: 'Categorias da Loja',
        description: 'Como você deseja organizar os produtos e quais banners quer destacar.',
        fields: [
            { id: 'categories', type: 'text', label: 'Ex: Beleza e Saúde, Casa e Cozinha, Pet, Eletrônicos', placeholder: 'Digite uma categoria...', icon: 'Tag', required: true },
            { id: 'banners_header', type: 'text', label: 'Banners Principais', placeholder: '', icon: 'Files', required: false }, // Agrupador visual
            { id: 'banner_featured', type: 'text', label: 'Banner Destaque', placeholder: 'Ex: Descubra nossa nova coleção exclusiva...', icon: 'Star', required: true },
            { id: 'banner_promo', type: 'text', label: 'Banner Promocional', placeholder: 'Ex: Oferta especial por tempo limitado...', icon: 'Zap', required: true },
            { id: 'banner_collections', type: 'text', label: 'Banner Coleções', placeholder: 'Ex: Explore nossa coleção premium...', icon: 'Layout', required: true },
            { id: 'banner_seasonal', type: 'text', label: 'Banner Sazonal', placeholder: 'Ex: Tendências da nova estação...', icon: 'CloudRain', required: true },
        ],
    },
    {
        id: 'step-7',
        title: 'Gateway de Pagamento',
        description: 'Configurações finais para deixar sua loja pronta para faturar.',
        fields: [
            { id: 'existing_store_url', type: 'text', label: 'URL da Loja Existente (Opcional)', placeholder: 'Digite uma categoria...', icon: 'Link' },
            {
                id: 'payment_gateways',
                type: 'grid-select',
                label: 'Gateway de Pagamento',
                icon: 'CreditCard',
                options: [
                    { label: 'APPMAX', value: 'appmax' },
                    { label: 'CARTPANDA', value: 'cartpanda' },
                    { label: 'KINGPAY', value: 'kingpay' },
                    { label: 'OUTRO', value: 'outro' }
                ],
                required: true
            },
            { id: 'social_header', type: 'text', label: 'Redes Sociais', icon: 'Share', placeholder: '' },
            { id: 'instagram_link', type: 'text', label: 'Instagram (Opcional)', placeholder: 'URL do seu perfil no Instagram', icon: 'BrandInstagram' },
            { id: 'facebook_link', type: 'text', label: 'Facebook (Opcional)', placeholder: 'URL do seu perfil no Facebook', icon: 'BrandFacebook' },
            { id: 'tiktok_link', type: 'text', label: 'TikTok (Opcional)', placeholder: 'URL do seu perfil no Tiktok', icon: 'BrandTiktok' },
            { id: 'terms_header', type: 'text', label: 'Termos e Condições', icon: 'FileText', placeholder: '' },
            { id: 'terms_accepted', type: 'checkbox', label: 'Entendo e concordo que alterações significativas no escopo acordado podem incorrer em custos adicionais e que o prazo de entrega pode variar conforme a complexidade do projeto', required: true },
            { id: 'additional_notes', type: 'textarea', label: 'Observações Adicionais (Opcional)', placeholder: 'Algum requisito especial ou dúvida sobre o projeto?', icon: 'Message' },
        ],
    },
];
