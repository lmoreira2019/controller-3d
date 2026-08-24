-- ==============================================================================
-- SISTEMA CONTROLLER 3D - SCHEMA SUPABASE (POSTGRESQL)
-- ==============================================================================
-- Execute este script no SQL Editor do seu painel Supabase (https://supabase.com)
-- Ele criará todas as tabelas, índices, triggers e políticas de segurança (RLS).
-- ==============================================================================

-- 1. EXTENSÕES NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==============================================================================
-- 2. TABELA DE PERFIS DE USUÁRIOS E LOJA (profiles)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    avatar_initial TEXT DEFAULT 'M',
    avatar_color TEXT DEFAULT '#F59E0B',
    role TEXT DEFAULT 'Operador & Gestor 3D',
    store_name TEXT NOT NULL DEFAULT 'Minha Loja 3D',
    store_slogan TEXT DEFAULT 'Impressão 3D & Prototipagem',
    store_phone TEXT DEFAULT '',
    store_email TEXT DEFAULT '',
    store_document TEXT DEFAULT '',
    store_city TEXT DEFAULT '',
    store_address TEXT DEFAULT '',
    store_logo_url TEXT DEFAULT '',
    default_pix_key TEXT DEFAULT '',
    default_warranty_terms TEXT DEFAULT 'Garantia de 30 dias contra defeitos de fabricação ou delaminação de camadas.',
    default_care_instructions TEXT DEFAULT 'Peças em PLA não devem ser expostas a temperaturas superiores a 60°C ou luz solar direta contínua.',
    default_delivery_days INTEGER DEFAULT 5,
    license_key TEXT DEFAULT '',
    license_type TEXT DEFAULT 'Vitalícia Pro',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 3. TABELA DE PRODUTOS DO CATÁLOGO (products)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Geral',
    time_hours NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    weight_grams NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    accessory_cost NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    cost NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    price_b2b NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    price_b2c NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    stock INTEGER DEFAULT 0,
    filament_type TEXT DEFAULT 'PLA',
    icon_name TEXT DEFAULT 'cube',
    tag_color TEXT DEFAULT '#3B82F6',
    sales_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 4. TABELA DE CLIENTES (CRM) (clients)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT DEFAULT 'Geral',
    address TEXT DEFAULT '',
    neighborhood TEXT DEFAULT '',
    store_link TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Oportunidade', -- 'Oportunidade', 'Relacionamento', 'Negociação', 'Cliente Ativo', 'Inativo'
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    document TEXT DEFAULT '',
    city TEXT DEFAULT '',
    general_notes TEXT DEFAULT '',
    orders_count INTEGER DEFAULT 0,
    total_spent NUMERIC(10, 2) DEFAULT 0.00,
    last_contact_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 5. TABELA DE HISTÓRICO DE CONTATOS DO CLIENTE (client_contacts)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.client_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    contact_date DATE NOT NULL DEFAULT CURRENT_DATE,
    note TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 6. TABELAS DE ESTOQUE / INSUMOS
-- ==============================================================================

-- 6.1 Filamentos (filaments)
CREATE TABLE IF NOT EXISTS public.filaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    brand TEXT NOT NULL DEFAULT '',
    material_type TEXT NOT NULL DEFAULT 'PLA',
    color_name TEXT NOT NULL DEFAULT '',
    color_hex TEXT NOT NULL DEFAULT '#3B82F6',
    weight_total_grams NUMERIC(10, 2) NOT NULL DEFAULT 1000.00,
    weight_remaining_grams NUMERIC(10, 2) NOT NULL DEFAULT 1000.00,
    min_stock_alert_grams NUMERIC(10, 2) NOT NULL DEFAULT 200.00,
    price_paid NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    cost_per_gram NUMERIC(10, 4) NOT NULL DEFAULT 0.00,
    supplier TEXT DEFAULT '',
    purchase_date DATE DEFAULT CURRENT_DATE,
    ams_slot INTEGER,
    status TEXT NOT NULL DEFAULT 'Disponível', -- 'Disponível', 'Acabando', 'Esgotado'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6.2 Embalagens (packaging_supplies)
CREATE TABLE IF NOT EXISTS public.packaging_supplies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Caixa', -- 'Caixa', 'Saco', 'Proteção', 'Brinde', 'Fita'
    package_quantity INTEGER NOT NULL DEFAULT 1,
    package_price_paid NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    unit_cost NUMERIC(10, 4) NOT NULL DEFAULT 0.00,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    min_stock_alert INTEGER NOT NULL DEFAULT 10,
    supplier TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6.3 Ferragens e Acessórios (hardware_supplies)
CREATE TABLE IF NOT EXISTS public.hardware_supplies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Chaveiro', -- 'Chaveiro', 'Fixação', 'Ímã', 'Mecânico', 'Outro'
    package_quantity INTEGER NOT NULL DEFAULT 1,
    package_price_paid NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    unit_cost NUMERIC(10, 4) NOT NULL DEFAULT 0.00,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    min_stock_alert INTEGER NOT NULL DEFAULT 20,
    supplier TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 7. TABELA DE VENDAS E PEDIDOS (sales_orders)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.sales_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    client_name TEXT NOT NULL,
    item_description TEXT NOT NULL,
    filament_type TEXT DEFAULT '',
    grams TEXT DEFAULT '',
    print_hours TEXT DEFAULT '',
    total_value NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'Imprimindo', -- 'Imprimindo', 'Fatiando', 'Concluído', 'Entregue', 'Cancelado'
    date_formatted TEXT DEFAULT '',
    payment_method TEXT DEFAULT 'Pix',
    payment_status TEXT DEFAULT 'Confirmado',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 8. TABELA DE ORÇAMENTOS (quotes & quote_items)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.quotes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    quote_number TEXT NOT NULL,
    client_name TEXT NOT NULL,
    client_document TEXT DEFAULT '',
    client_phone TEXT DEFAULT '',
    client_email TEXT DEFAULT '',
    client_address TEXT DEFAULT '',
    issue_date DATE DEFAULT CURRENT_DATE,
    valid_until_date DATE,
    estimated_delivery_date DATE,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount NUMERIC(10, 2) DEFAULT 0.00,
    freight_cost NUMERIC(10, 2) DEFAULT 0.00,
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    payment_type TEXT DEFAULT 'entry_50_50',
    down_payment_percentage NUMERIC(5, 2) DEFAULT 50.00,
    down_payment_amount NUMERIC(10, 2) DEFAULT 0.00,
    remaining_amount NUMERIC(10, 2) DEFAULT 0.00,
    payment_status TEXT DEFAULT 'pending',
    payment_method TEXT DEFAULT 'Pix',
    observations TEXT DEFAULT '',
    terms TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.quote_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    filament_type TEXT DEFAULT '',
    color TEXT DEFAULT '',
    resolution TEXT DEFAULT '',
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    weight_grams NUMERIC(10, 2) DEFAULT 0.00,
    print_time_hours NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 9. TABELA DE NOTIFICAÇÕES (system_notifications)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.system_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info', -- 'warning', 'alert', 'info', 'success'
    timestamp_formatted TEXT DEFAULT 'Agora',
    is_read BOOLEAN DEFAULT FALSE,
    link_tab TEXT DEFAULT 'home',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 10. TABELA DE IMPRESSORAS (printers)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.printers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    model TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Online', -- 'Online', 'Imprimindo', 'Ociosa', 'Offline'
    ip_address TEXT DEFAULT '',
    nozzle_temp NUMERIC(6, 2) DEFAULT 0.00,
    target_nozzle_temp NUMERIC(6, 2) DEFAULT 0.00,
    bed_temp NUMERIC(6, 2) DEFAULT 0.00,
    target_bed_temp NUMERIC(6, 2) DEFAULT 0.00,
    speed_percentage INTEGER DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- 11. HABILITAÇÃO DE ROW LEVEL SECURITY (RLS) EM TODAS AS TABELAS
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.filaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packaging_supplies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hardware_supplies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.printers ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 12. POLÍTICAS DE ACESSO (POLICIES)
-- Permitem que cada usuário leia, crie, edite e delete SOMENTE seus próprios dados.
-- ==============================================================================

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Products
CREATE POLICY "Users can manage own products" ON public.products FOR ALL USING (auth.uid() = user_id);

-- Clients
CREATE POLICY "Users can manage own clients" ON public.clients FOR ALL USING (auth.uid() = user_id);

-- Client Contacts (através do client_id)
CREATE POLICY "Users can manage own client contacts" ON public.client_contacts FOR ALL
    USING (EXISTS (SELECT 1 FROM public.clients WHERE clients.id = client_contacts.client_id AND clients.user_id = auth.uid()));

-- Filaments
CREATE POLICY "Users can manage own filaments" ON public.filaments FOR ALL USING (auth.uid() = user_id);

-- Packaging Supplies
CREATE POLICY "Users can manage own packaging" ON public.packaging_supplies FOR ALL USING (auth.uid() = user_id);

-- Hardware Supplies
CREATE POLICY "Users can manage own hardware" ON public.hardware_supplies FOR ALL USING (auth.uid() = user_id);

-- Sales Orders
CREATE POLICY "Users can manage own sales" ON public.sales_orders FOR ALL USING (auth.uid() = user_id);

-- Quotes
CREATE POLICY "Users can manage own quotes" ON public.quotes FOR ALL USING (auth.uid() = user_id);

-- Quote Items
CREATE POLICY "Users can manage own quote items" ON public.quote_items FOR ALL
    USING (EXISTS (SELECT 1 FROM public.quotes WHERE quotes.id = quote_items.quote_id AND quotes.user_id = auth.uid()));

-- System Notifications
CREATE POLICY "Users can manage own notifications" ON public.system_notifications FOR ALL USING (auth.uid() = user_id);

-- Printers
CREATE POLICY "Users can manage own printers" ON public.printers FOR ALL USING (auth.uid() = user_id);

-- ==============================================================================
-- 13. TRIGGER AUTOMÁTICO PARA CRIAR PERFIL AO REGISTRAR NO AUTH
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, name, avatar_initial)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
        UPPER(SUBSTRING(COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), 1, 1))
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 14. ÍNDICES DE ALTA PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_products_user ON public.products(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_user ON public.clients(user_id);
CREATE INDEX IF NOT EXISTS idx_filaments_user ON public.filaments(user_id);
CREATE INDEX IF NOT EXISTS idx_packaging_user ON public.packaging_supplies(user_id);
CREATE INDEX IF NOT EXISTS idx_hardware_user ON public.hardware_supplies(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_user ON public.sales_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_user ON public.quotes(user_id);
