# 📱 Aplicativo de Documentos - Setup Completo

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn
- Conta no [Supabase](https://supabase.com)

## 🚀 Configuração do Supabase

### 1. Criar Projeto no Supabase
```bash
# Acesse https://supabase.com e crie uma conta
# Clique em "New Project"
# Escolha nome, senha e região (us-east-1 para melhor performance)
```

### 2. Configurar Tabelas no Supabase
No SQL Editor do Supabase, execute:

```sql
-- Tabela de usuários
CREATE TABLE public.users (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password text,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT users_pkey PRIMARY KEY (id)
);

-- Tabela de documentos
CREATE TABLE public.documents (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  name text,
  file_url text,
  type text,
  date text,
  notes text,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT documents_pkey PRIMARY KEY (id),
  CONSTRAINT documents_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);

-- Tabela de medicamentos
CREATE TABLE public.medicines (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  name text NOT NULL,
  dosage text,
  frequency text,
  times text,
  notes text,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT medicines_pkey PRIMARY KEY (id),
  CONSTRAINT medicines_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);

-- Tabela de consultas
CREATE TABLE public.appointments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  type text,
  date text,
  time text,
  location text,
  doctor text,
  notes text,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT appointments_pkey PRIMARY KEY (id),
  CONSTRAINT appointments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);
```

### 3. Configurar Políticas de Segurança (RLS)
```sql
-- Ativar Row Level Security em todas as tabelas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Políticas para usuários (cada usuário vê apenas seus dados)
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Políticas para documentos
CREATE POLICY "Users can view own documents" ON documents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents" ON documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents" ON documents
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents" ON documents
  FOR DELETE USING (auth.uid() = user_id);

-- Políticas similares para medicines e appointments...
```

### 4. Obter Credenciais do Supabase
```bash
# No dashboard do Supabase, vá em Settings > API
# Anote:
# - URL do projeto
# - Chave pública (anon key)
```

## ⚙️ Configuração do Projeto React Native

### 1. Instalar Dependências
```bash
# Navegue até o diretório do projeto
cd seu-projeto

# Instalar dependências do React Native
npm install

# Instalar dependências do Supabase
npm install @supabase/supabase-js
npm install @react-native-async-storage/async-storage

# Instalar ícones (se usar Expo)
npx expo install @expo/vector-icons

# Ou se for React Native puro:
npm install react-native-vector-icons
```

### 2. Configurar Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto:

```env
EXPO_PUBLIC_SUPABASE_URL=sua_url_do_supabase
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
```

### 3. Criar Cliente do Supabase
Crie um arquivo `lib/supabase.ts`:

```typescript
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
```

### 4. Atualizar a Tela de Documentos para Usar Supabase
Substitua as funções de API na tela de documentos:

```typescript
// Substituir fetchDocuments por:
const fetchDocuments = async () => {
  try {
    setLoading(true);
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    setDocuments(data || []);
  } catch (err) {
    setError('Erro ao carregar documentos');
    console.error(err);
  } finally {
    setLoading(false);
  }
};

// Substituir handleSaveDocument por:
const handleSaveDocument = async () => {
  try {
    if (editingDocument) {
      const { error } = await supabase
        .from('documents')
        .update(formData)
        .eq('id', editingDocument.id);
      
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('documents')
        .insert([{ ...formData, user_id: (await supabase.auth.getUser()).data.user?.id }]);
      
      if (error) throw error;
    }

    await fetchDocuments();
    handleCloseModal();
    Alert.alert('Sucesso', editingDocument ? 'Documento atualizado!' : 'Documento adicionado!');
  } catch (err) {
    Alert.alert('Erro', 'Erro ao salvar documento');
    console.error(err);
  }
};

// Substituir handleDeleteDocument por:
const handleDeleteDocument = async (id: string) => {
  try {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    await fetchDocuments();
    Alert.alert('Sucesso', 'Documento excluído!');
  } catch (err) {
    Alert.alert('Erro', 'Erro ao excluir documento');
    console.error(err);
  }
};
```

## 🏃‍♂️ Executar a Aplicação

### 1. Desenvolvimento
```bash
# Para Expo
npx expo start

# Para React Native CLI (iOS)
npx react-native run-ios

# Para React Native CLI (Android)
npx react-native run-android
```

### 2. Build para Produção
```bash
# Expo
npx expo build:android
npx expo build:ios

# React Native CLI
cd android && ./gradlew assembleRelease
```

## 🔧 Solução de Problemas Comuns

### Erro de CORS no Supabase
```sql
-- No SQL Editor do Supabase, execute:
-- Isso permite requisições do seu domínio
-- (Normalmente já configurado automaticamente)
```

### Erro de Permissões
```sql
-- Verificar se RLS está ativado
SELECT * FROM pg_policies WHERE tablename = 'documents';

-- Se necessário, recriar políticas
DROP POLICY IF EXISTS "Users can view own documents" ON documents;
-- Recriar as políticas conforme acima
```

### Erro de Conexão
```bash
# Verificar se as variáveis de ambiente estão corretas
echo $EXPO_PUBLIC_SUPABASE_URL

# Reiniciar o bundler
npx expo start --clear
```

## 📱 Estrutura Final do Projeto
```
seu-projeto/
├── app/
│   └── (tabs)/
│       └── documents.tsx
├── lib/
│   └── supabase.ts
├── .env
├── package.json
└── tsconfig.json
```

Agora sua aplicação está configurada e pronta para usar o Supabase como backend! 🎉
