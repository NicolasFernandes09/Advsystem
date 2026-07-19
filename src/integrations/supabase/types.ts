export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      casos_salario_maternidade: {
        Row: {
          advbox_stage_id: string | null;
          advbox_step_id: string | null;
          advbox_task_id: string | null;
          categoria_segurada: string | null;
          cliente_id: string;
          contribuicao_direito: string | null;
          created_at: string;
          data_concessao: string | null;
          data_entrada: string;
          data_faturamento: string | null;
          data_fechamento: string | null;
          data_parto: string | null;
          data_protocolo: string | null;
          data_protocolo_ts: string | null;
          dpp: string | null;
          estrategia_administrativa: string | null;
          estrategia_judicial: string | null;
          exigencias: string | null;
          fase_judicial: string | null;
          gps_complementar: string | null;
          id: string;
          implantacao_judicial: string | null;
          num_contribuicoes_validas: number | null;
          numero_protocolo: string | null;
          observacoes: string | null;
          observacoes_juridicas: string | null;
          periodo_graca: string | null;
          pipeline_order: number | null;
          pipeline_stage: string | null;
          prazo_exigencia: string | null;
          prioridade: string | null;
          processo_judicial: string | null;
          qualidade_segurada: string | null;
          recurso_judicial: string | null;
          responsavel: string | null;
          resultado_administrativo: string | null;
          risco: string | null;
          rpv: string | null;
          sentenca: string | null;
          status_inss: string | null;
          tags: string[] | null;
          tese: string | null;
          ultima_contribuicao: string | null;
          updated_at: string;
          user_id: string;
          vendedora: string | null;
          viabilidade: string | null;
        };
        Insert: {
          advbox_stage_id?: string | null;
          advbox_step_id?: string | null;
          advbox_task_id?: string | null;
          categoria_segurada?: string | null;
          cliente_id: string;
          contribuicao_direito?: string | null;
          created_at?: string;
          data_concessao?: string | null;
          data_entrada?: string;
          data_faturamento?: string | null;
          data_fechamento?: string | null;
          data_parto?: string | null;
          data_protocolo?: string | null;
          data_protocolo_ts?: string | null;
          dpp?: string | null;
          estrategia_administrativa?: string | null;
          estrategia_judicial?: string | null;
          exigencias?: string | null;
          fase_judicial?: string | null;
          gps_complementar?: string | null;
          id?: string;
          implantacao_judicial?: string | null;
          num_contribuicoes_validas?: number | null;
          numero_protocolo?: string | null;
          observacoes?: string | null;
          observacoes_juridicas?: string | null;
          periodo_graca?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: string | null;
          prazo_exigencia?: string | null;
          prioridade?: string | null;
          processo_judicial?: string | null;
          qualidade_segurada?: string | null;
          recurso_judicial?: string | null;
          responsavel?: string | null;
          resultado_administrativo?: string | null;
          risco?: string | null;
          rpv?: string | null;
          sentenca?: string | null;
          status_inss?: string | null;
          tags?: string[] | null;
          tese?: string | null;
          ultima_contribuicao?: string | null;
          updated_at?: string;
          user_id: string;
          vendedora?: string | null;
          viabilidade?: string | null;
        };
        Update: {
          advbox_stage_id?: string | null;
          advbox_step_id?: string | null;
          advbox_task_id?: string | null;
          categoria_segurada?: string | null;
          cliente_id?: string;
          contribuicao_direito?: string | null;
          created_at?: string;
          data_concessao?: string | null;
          data_entrada?: string;
          data_faturamento?: string | null;
          data_fechamento?: string | null;
          data_parto?: string | null;
          data_protocolo?: string | null;
          data_protocolo_ts?: string | null;
          dpp?: string | null;
          estrategia_administrativa?: string | null;
          estrategia_judicial?: string | null;
          exigencias?: string | null;
          fase_judicial?: string | null;
          gps_complementar?: string | null;
          id?: string;
          implantacao_judicial?: string | null;
          num_contribuicoes_validas?: number | null;
          numero_protocolo?: string | null;
          observacoes?: string | null;
          observacoes_juridicas?: string | null;
          periodo_graca?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: string | null;
          prazo_exigencia?: string | null;
          prioridade?: string | null;
          processo_judicial?: string | null;
          qualidade_segurada?: string | null;
          recurso_judicial?: string | null;
          responsavel?: string | null;
          resultado_administrativo?: string | null;
          risco?: string | null;
          rpv?: string | null;
          sentenca?: string | null;
          status_inss?: string | null;
          tags?: string[] | null;
          tese?: string | null;
          ultima_contribuicao?: string | null;
          updated_at?: string;
          user_id?: string;
          vendedora?: string | null;
          viabilidade?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "casos_salario_maternidade_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      clientes: {
        Row: {
          advbox_cliente_id: string | null;
          campanha: string | null;
          chance_fechamento: number | null;
          cidade: string | null;
          cpf: string | null;
          cpl: number | null;
          created_at: string;
          data_entrada: string;
          email: string | null;
          endereco: string | null;
          estado: string | null;
          id: string;
          nome: string;
          observacoes: string | null;
          origem: string | null;
          pipeline_order: number | null;
          pipeline_stage: string | null;
          prioridade: string | null;
          responsavel: string | null;
          score: number | null;
          tags: string[] | null;
          telefone: string | null;
          temperatura: string | null;
          updated_at: string;
          user_id: string;
          whatsapp: string | null;
        };
        Insert: {
          advbox_cliente_id?: string | null;
          campanha?: string | null;
          chance_fechamento?: number | null;
          cidade?: string | null;
          cpf?: string | null;
          cpl?: number | null;
          created_at?: string;
          data_entrada?: string;
          email?: string | null;
          endereco?: string | null;
          estado?: string | null;
          id?: string;
          nome: string;
          observacoes?: string | null;
          origem?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: string | null;
          prioridade?: string | null;
          responsavel?: string | null;
          score?: number | null;
          tags?: string[] | null;
          telefone?: string | null;
          temperatura?: string | null;
          updated_at?: string;
          user_id: string;
          whatsapp?: string | null;
        };
        Update: {
          advbox_cliente_id?: string | null;
          campanha?: string | null;
          chance_fechamento?: number | null;
          cidade?: string | null;
          cpf?: string | null;
          cpl?: number | null;
          created_at?: string;
          data_entrada?: string;
          email?: string | null;
          endereco?: string | null;
          estado?: string | null;
          id?: string;
          nome?: string;
          observacoes?: string | null;
          origem?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: string | null;
          prioridade?: string | null;
          responsavel?: string | null;
          score?: number | null;
          tags?: string[] | null;
          telefone?: string | null;
          temperatura?: string | null;
          updated_at?: string;
          user_id?: string;
          whatsapp?: string | null;
        };
        Relationships: [];
      };
      colaboradores: {
        Row: {
          ativo: boolean | null;
          avatar_url: string | null;
          cargo: string | null;
          comissao_percentual: number | null;
          created_at: string;
          data_admissao: string | null;
          departamento: string | null;
          email: string | null;
          id: string;
          nome: string;
          telefone: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          ativo?: boolean | null;
          avatar_url?: string | null;
          cargo?: string | null;
          comissao_percentual?: number | null;
          created_at?: string;
          data_admissao?: string | null;
          departamento?: string | null;
          email?: string | null;
          id?: string;
          nome: string;
          telefone?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          ativo?: boolean | null;
          avatar_url?: string | null;
          cargo?: string | null;
          comissao_percentual?: number | null;
          created_at?: string;
          data_admissao?: string | null;
          departamento?: string | null;
          email?: string | null;
          id?: string;
          nome?: string;
          telefone?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      faturamentos: {
        Row: {
          caso_sm_id: string | null;
          cliente_id: string;
          created_at: string;
          data_pagamento: string | null;
          data_vencimento: string | null;
          descricao: string | null;
          id: string;
          status: string;
          tipo: string;
          updated_at: string;
          user_id: string | null;
          valor: number;
        };
        Insert: {
          caso_sm_id?: string | null;
          cliente_id: string;
          created_at?: string;
          data_pagamento?: string | null;
          data_vencimento?: string | null;
          descricao?: string | null;
          id?: string;
          status?: string;
          tipo?: string;
          updated_at?: string;
          user_id?: string | null;
          valor?: number;
        };
        Update: {
          caso_sm_id?: string | null;
          cliente_id?: string;
          created_at?: string;
          data_pagamento?: string | null;
          data_vencimento?: string | null;
          descricao?: string | null;
          id?: string;
          status?: string;
          tipo?: string;
          updated_at?: string;
          user_id?: string | null;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "faturamentos_caso_sm_id_fkey";
            columns: ["caso_sm_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "faturamentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      historico_operacional: {
        Row: {
          caso_sm_id: string | null;
          cliente_id: string;
          created_at: string;
          dados: Json | null;
          descricao: string;
          id: string;
          tipo: string;
          user_id: string | null;
        };
        Insert: {
          caso_sm_id?: string | null;
          cliente_id: string;
          created_at?: string;
          dados?: Json | null;
          descricao: string;
          id?: string;
          tipo: string;
          user_id?: string | null;
        };
        Update: {
          caso_sm_id?: string | null;
          cliente_id?: string;
          created_at?: string;
          dados?: Json | null;
          descricao?: string;
          id?: string;
          tipo?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "historico_operacional_caso_sm_id_fkey";
            columns: ["caso_sm_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "historico_operacional_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_documents: {
        Row: {
          created_at: string;
          id: string;
          lead_id: string;
          nome: string;
          status: string | null;
          tipo: string | null;
          url: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          lead_id: string;
          nome: string;
          status?: string | null;
          tipo?: string | null;
          url?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          lead_id?: string;
          nome?: string;
          status?: string | null;
          tipo?: string | null;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lead_documents_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_history: {
        Row: {
          created_at: string;
          dados: Json | null;
          descricao: string;
          id: string;
          lead_id: string;
          tipo: string;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          dados?: Json | null;
          descricao: string;
          id?: string;
          lead_id: string;
          tipo: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          dados?: Json | null;
          descricao?: string;
          id?: string;
          lead_id?: string;
          tipo?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lead_history_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          campanha: string | null;
          categoria_segurada: Database["public"]["Enums"]["categoria_segurada"] | null;
          chance_fechamento: number | null;
          cidade: string | null;
          contribuicao_direito: string | null;
          cpf: string | null;
          cpl: number | null;
          created_at: string;
          data_entrada: string;
          data_parto: string | null;
          dpp: string | null;
          email: string | null;
          endereco: string | null;
          estado: string | null;
          gps: string | null;
          id: string;
          necessidade_complementacao: string | null;
          nome: string;
          observacoes: string | null;
          observacoes_juridicas: string | null;
          origem: string | null;
          pendencias_juridicas: string | null;
          pipeline_order: number | null;
          pipeline_stage: Database["public"]["Enums"]["pipeline_stage"] | null;
          prioridade: Database["public"]["Enums"]["lead_priority"] | null;
          responsavel: string | null;
          risco: string | null;
          score: number | null;
          tags: string[] | null;
          telefone: string | null;
          temperatura: Database["public"]["Enums"]["lead_temperature"] | null;
          tese: string | null;
          updated_at: string;
          user_id: string;
          viabilidade: string | null;
          whatsapp: string | null;
        };
        Insert: {
          campanha?: string | null;
          categoria_segurada?: Database["public"]["Enums"]["categoria_segurada"] | null;
          chance_fechamento?: number | null;
          cidade?: string | null;
          contribuicao_direito?: string | null;
          cpf?: string | null;
          cpl?: number | null;
          created_at?: string;
          data_entrada?: string;
          data_parto?: string | null;
          dpp?: string | null;
          email?: string | null;
          endereco?: string | null;
          estado?: string | null;
          gps?: string | null;
          id?: string;
          necessidade_complementacao?: string | null;
          nome: string;
          observacoes?: string | null;
          observacoes_juridicas?: string | null;
          origem?: string | null;
          pendencias_juridicas?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: Database["public"]["Enums"]["pipeline_stage"] | null;
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null;
          responsavel?: string | null;
          risco?: string | null;
          score?: number | null;
          tags?: string[] | null;
          telefone?: string | null;
          temperatura?: Database["public"]["Enums"]["lead_temperature"] | null;
          tese?: string | null;
          updated_at?: string;
          user_id: string;
          viabilidade?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          campanha?: string | null;
          categoria_segurada?: Database["public"]["Enums"]["categoria_segurada"] | null;
          chance_fechamento?: number | null;
          cidade?: string | null;
          contribuicao_direito?: string | null;
          cpf?: string | null;
          cpl?: number | null;
          created_at?: string;
          data_entrada?: string;
          data_parto?: string | null;
          dpp?: string | null;
          email?: string | null;
          endereco?: string | null;
          estado?: string | null;
          gps?: string | null;
          id?: string;
          necessidade_complementacao?: string | null;
          nome?: string;
          observacoes?: string | null;
          observacoes_juridicas?: string | null;
          origem?: string | null;
          pendencias_juridicas?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: Database["public"]["Enums"]["pipeline_stage"] | null;
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null;
          responsavel?: string | null;
          risco?: string | null;
          score?: number | null;
          tags?: string[] | null;
          telefone?: string | null;
          temperatura?: Database["public"]["Enums"]["lead_temperature"] | null;
          tese?: string | null;
          updated_at?: string;
          user_id?: string;
          viabilidade?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [];
      };
      sm_clientes: {
        Row: {
          campanha: string | null;
          categoria_segurada: Database["public"]["Enums"]["categoria_segurada"] | null;
          cidade: string | null;
          contribuicao_direito: string | null;
          cpf: string | null;
          created_at: string;
          data_concessao: string | null;
          data_entrada: string;
          data_faturamento: string | null;
          data_fechamento: string | null;
          data_parto: string | null;
          data_protocolo: string | null;
          data_protocolo_ts: string | null;
          dpp: string | null;
          email: string | null;
          endereco: string | null;
          estado: string | null;
          estrategia_administrativa: string | null;
          estrategia_judicial: string | null;
          exigencias: string | null;
          fase_judicial: string | null;
          gps_complementar: string | null;
          id: string;
          implantacao_judicial: string | null;
          nome: string;
          num_contribuicoes_validas: number | null;
          numero_protocolo: string | null;
          observacoes: string | null;
          observacoes_juridicas: string | null;
          origem: string | null;
          periodo_graca: string | null;
          pipeline_order: number | null;
          pipeline_stage: Database["public"]["Enums"]["sm_pipeline_stage"] | null;
          prazo_exigencia: string | null;
          prioridade: Database["public"]["Enums"]["lead_priority"] | null;
          processo_judicial: string | null;
          qualidade_segurada: string | null;
          recurso_judicial: string | null;
          responsavel: string | null;
          resultado_administrativo: string | null;
          risco: string | null;
          rpv: string | null;
          sentenca: string | null;
          status_financeiro: string | null;
          status_inss: string | null;
          tags: string[] | null;
          telefone: string | null;
          tese: string | null;
          ultima_contribuicao: string | null;
          updated_at: string;
          user_id: string;
          valor_faturamento: number | null;
          valor_honorarios: number | null;
          valor_pagamentos: number | null;
          vendedora: string | null;
          viabilidade: string | null;
          whatsapp: string | null;
        };
        Insert: {
          campanha?: string | null;
          categoria_segurada?: Database["public"]["Enums"]["categoria_segurada"] | null;
          cidade?: string | null;
          contribuicao_direito?: string | null;
          cpf?: string | null;
          created_at?: string;
          data_concessao?: string | null;
          data_entrada?: string;
          data_faturamento?: string | null;
          data_fechamento?: string | null;
          data_parto?: string | null;
          data_protocolo?: string | null;
          data_protocolo_ts?: string | null;
          dpp?: string | null;
          email?: string | null;
          endereco?: string | null;
          estado?: string | null;
          estrategia_administrativa?: string | null;
          estrategia_judicial?: string | null;
          exigencias?: string | null;
          fase_judicial?: string | null;
          gps_complementar?: string | null;
          id?: string;
          implantacao_judicial?: string | null;
          nome: string;
          num_contribuicoes_validas?: number | null;
          numero_protocolo?: string | null;
          observacoes?: string | null;
          observacoes_juridicas?: string | null;
          origem?: string | null;
          periodo_graca?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: Database["public"]["Enums"]["sm_pipeline_stage"] | null;
          prazo_exigencia?: string | null;
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null;
          processo_judicial?: string | null;
          qualidade_segurada?: string | null;
          recurso_judicial?: string | null;
          responsavel?: string | null;
          resultado_administrativo?: string | null;
          risco?: string | null;
          rpv?: string | null;
          sentenca?: string | null;
          status_financeiro?: string | null;
          status_inss?: string | null;
          tags?: string[] | null;
          telefone?: string | null;
          tese?: string | null;
          ultima_contribuicao?: string | null;
          updated_at?: string;
          user_id: string;
          valor_faturamento?: number | null;
          valor_honorarios?: number | null;
          valor_pagamentos?: number | null;
          vendedora?: string | null;
          viabilidade?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          campanha?: string | null;
          categoria_segurada?: Database["public"]["Enums"]["categoria_segurada"] | null;
          cidade?: string | null;
          contribuicao_direito?: string | null;
          cpf?: string | null;
          created_at?: string;
          data_concessao?: string | null;
          data_entrada?: string;
          data_faturamento?: string | null;
          data_fechamento?: string | null;
          data_parto?: string | null;
          data_protocolo?: string | null;
          data_protocolo_ts?: string | null;
          dpp?: string | null;
          email?: string | null;
          endereco?: string | null;
          estado?: string | null;
          estrategia_administrativa?: string | null;
          estrategia_judicial?: string | null;
          exigencias?: string | null;
          fase_judicial?: string | null;
          gps_complementar?: string | null;
          id?: string;
          implantacao_judicial?: string | null;
          nome?: string;
          num_contribuicoes_validas?: number | null;
          numero_protocolo?: string | null;
          observacoes?: string | null;
          observacoes_juridicas?: string | null;
          origem?: string | null;
          periodo_graca?: string | null;
          pipeline_order?: number | null;
          pipeline_stage?: Database["public"]["Enums"]["sm_pipeline_stage"] | null;
          prazo_exigencia?: string | null;
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null;
          processo_judicial?: string | null;
          qualidade_segurada?: string | null;
          recurso_judicial?: string | null;
          responsavel?: string | null;
          resultado_administrativo?: string | null;
          risco?: string | null;
          rpv?: string | null;
          sentenca?: string | null;
          status_financeiro?: string | null;
          status_inss?: string | null;
          tags?: string[] | null;
          telefone?: string | null;
          tese?: string | null;
          ultima_contribuicao?: string | null;
          updated_at?: string;
          user_id?: string;
          valor_faturamento?: number | null;
          valor_honorarios?: number | null;
          valor_pagamentos?: number | null;
          vendedora?: string | null;
          viabilidade?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          ativo: boolean;
          created_at: string;
          email: string | null;
          id: string;
          nome: string | null;
          updated_at: string;
        };
        Insert: {
          ativo?: boolean;
          created_at?: string;
          email?: string | null;
          id: string;
          nome?: string | null;
          updated_at?: string;
        };
        Update: {
          ativo?: boolean;
          created_at?: string;
          email?: string | null;
          id?: string;
          nome?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      sm_documentos: {
        Row: {
          cliente_id: string;
          created_at: string;
          id: string;
          nome: string;
          obrigatorio: boolean | null;
          status: string | null;
          tipo: string | null;
          url: string | null;
        };
        Insert: {
          cliente_id: string;
          created_at?: string;
          id?: string;
          nome: string;
          obrigatorio?: boolean | null;
          status?: string | null;
          tipo?: string | null;
          url?: string | null;
        };
        Update: {
          cliente_id?: string;
          created_at?: string;
          id?: string;
          nome?: string;
          obrigatorio?: boolean | null;
          status?: string | null;
          tipo?: string | null;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sm_documentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "sm_clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      sm_historico: {
        Row: {
          cliente_id: string;
          created_at: string;
          dados: Json | null;
          descricao: string;
          id: string;
          tipo: string;
          user_id: string | null;
        };
        Insert: {
          cliente_id: string;
          created_at?: string;
          dados?: Json | null;
          descricao: string;
          id?: string;
          tipo: string;
          user_id?: string | null;
        };
        Update: {
          cliente_id?: string;
          created_at?: string;
          dados?: Json | null;
          descricao?: string;
          id?: string;
          tipo?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sm_historico_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "sm_clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      agenda_eventos: {
        Row: {
          caso_id: string | null;
          cliente_id: string | null;
          created_at: string;
          data_fim: string | null;
          data_inicio: string;
          descricao: string | null;
          id: string;
          lembrete_minutos_antes: number | null;
          recorrencia_id: string | null;
          responsavel_id: string | null;
          status: Database["public"]["Enums"]["agenda_status"];
          tipo: Database["public"]["Enums"]["agenda_tipo"];
          titulo: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          caso_id?: string | null;
          cliente_id?: string | null;
          created_at?: string;
          data_fim?: string | null;
          data_inicio: string;
          descricao?: string | null;
          id?: string;
          lembrete_minutos_antes?: number | null;
          recorrencia_id?: string | null;
          responsavel_id?: string | null;
          status?: Database["public"]["Enums"]["agenda_status"];
          tipo?: Database["public"]["Enums"]["agenda_tipo"];
          titulo: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          caso_id?: string | null;
          cliente_id?: string | null;
          created_at?: string;
          data_fim?: string | null;
          data_inicio?: string;
          descricao?: string | null;
          id?: string;
          lembrete_minutos_antes?: number | null;
          recorrencia_id?: string | null;
          responsavel_id?: string | null;
          status?: Database["public"]["Enums"]["agenda_status"];
          tipo?: Database["public"]["Enums"]["agenda_tipo"];
          titulo?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "agenda_eventos_caso_id_fkey";
            columns: ["caso_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "agenda_eventos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "agenda_eventos_responsavel_id_fkey";
            columns: ["responsavel_id"];
            isOneToOne: false;
            referencedRelation: "colaboradores";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_log: {
        Row: {
          acao: string;
          created_at: string;
          dados_antigos: Json | null;
          dados_novos: Json | null;
          id: string;
          registro_id: string;
          tabela: string;
          user_id: string | null;
        };
        Insert: {
          acao: string;
          created_at?: string;
          dados_antigos?: Json | null;
          dados_novos?: Json | null;
          id?: string;
          registro_id: string;
          tabela: string;
          user_id?: string | null;
        };
        Update: {
          acao?: string;
          created_at?: string;
          dados_antigos?: Json | null;
          dados_novos?: Json | null;
          id?: string;
          registro_id?: string;
          tabela?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      contratos: {
        Row: {
          arquivo_pdf: string | null;
          caso_id: string | null;
          cliente_id: string;
          created_at: string;
          data_assinatura: string | null;
          data_envio: string | null;
          id: string;
          status: Database["public"]["Enums"]["contrato_status"];
          tipo_contrato: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          arquivo_pdf?: string | null;
          caso_id?: string | null;
          cliente_id: string;
          created_at?: string;
          data_assinatura?: string | null;
          data_envio?: string | null;
          id?: string;
          status?: Database["public"]["Enums"]["contrato_status"];
          tipo_contrato?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          arquivo_pdf?: string | null;
          caso_id?: string | null;
          cliente_id?: string;
          created_at?: string;
          data_assinatura?: string | null;
          data_envio?: string | null;
          id?: string;
          status?: Database["public"]["Enums"]["contrato_status"];
          tipo_contrato?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contratos_caso_id_fkey";
            columns: ["caso_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      contrato_templates: {
        Row: {
          ativo: boolean;
          categoria: string;
          corpo_clausulas: string;
          created_at: string;
          id: string;
          nome: string;
          user_id: string | null;
          versao: number;
        };
        Insert: {
          ativo?: boolean;
          categoria: string;
          corpo_clausulas: string;
          created_at?: string;
          id?: string;
          nome: string;
          user_id?: string | null;
          versao?: number;
        };
        Update: {
          ativo?: boolean;
          categoria?: string;
          corpo_clausulas?: string;
          created_at?: string;
          id?: string;
          nome?: string;
          user_id?: string | null;
          versao?: number;
        };
        Relationships: [];
      };
      documentos: {
        Row: {
          arquivo_url: string | null;
          caso_id: string | null;
          cliente_id: string;
          created_at: string;
          id: string;
          nome: string;
          observacao: string | null;
          status: Database["public"]["Enums"]["documento_status"];
          tipo_documento: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          arquivo_url?: string | null;
          caso_id?: string | null;
          cliente_id: string;
          created_at?: string;
          id?: string;
          nome: string;
          observacao?: string | null;
          status?: Database["public"]["Enums"]["documento_status"];
          tipo_documento?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          arquivo_url?: string | null;
          caso_id?: string | null;
          cliente_id?: string;
          created_at?: string;
          id?: string;
          nome?: string;
          observacao?: string | null;
          status?: Database["public"]["Enums"]["documento_status"];
          tipo_documento?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "documentos_caso_id_fkey";
            columns: ["caso_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documentos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      followups: {
        Row: {
          caso_id: string | null;
          cliente_id: string;
          created_at: string;
          data_agendada: string;
          executado_em: string | null;
          id: string;
          mensagem: string | null;
          responsavel_id: string | null;
          status: Database["public"]["Enums"]["followup_status"];
          tipo: Database["public"]["Enums"]["followup_tipo"];
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          caso_id?: string | null;
          cliente_id: string;
          created_at?: string;
          data_agendada?: string;
          executado_em?: string | null;
          id?: string;
          mensagem?: string | null;
          responsavel_id?: string | null;
          status?: Database["public"]["Enums"]["followup_status"];
          tipo?: Database["public"]["Enums"]["followup_tipo"];
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          caso_id?: string | null;
          cliente_id?: string;
          created_at?: string;
          data_agendada?: string;
          executado_em?: string | null;
          id?: string;
          mensagem?: string | null;
          responsavel_id?: string | null;
          status?: Database["public"]["Enums"]["followup_status"];
          tipo?: Database["public"]["Enums"]["followup_tipo"];
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "followups_caso_id_fkey";
            columns: ["caso_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "followups_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "followups_responsavel_id_fkey";
            columns: ["responsavel_id"];
            isOneToOne: false;
            referencedRelation: "colaboradores";
            referencedColumns: ["id"];
          },
        ];
      };
      tarefas: {
        Row: {
          caso_id: string | null;
          cliente_id: string | null;
          concluida_em: string | null;
          created_at: string;
          descricao: string | null;
          id: string;
          prazo: string | null;
          prioridade: Database["public"]["Enums"]["tarefa_prioridade"];
          responsavel_id: string | null;
          status: Database["public"]["Enums"]["tarefa_status"];
          titulo: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          caso_id?: string | null;
          cliente_id?: string | null;
          concluida_em?: string | null;
          created_at?: string;
          descricao?: string | null;
          id?: string;
          prazo?: string | null;
          prioridade?: Database["public"]["Enums"]["tarefa_prioridade"];
          responsavel_id?: string | null;
          status?: Database["public"]["Enums"]["tarefa_status"];
          titulo: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          caso_id?: string | null;
          cliente_id?: string | null;
          concluida_em?: string | null;
          created_at?: string;
          descricao?: string | null;
          id?: string;
          prazo?: string | null;
          prioridade?: Database["public"]["Enums"]["tarefa_prioridade"];
          responsavel_id?: string | null;
          status?: Database["public"]["Enums"]["tarefa_status"];
          titulo?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tarefas_caso_id_fkey";
            columns: ["caso_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarefas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarefas_responsavel_id_fkey";
            columns: ["responsavel_id"];
            isOneToOne: false;
            referencedRelation: "colaboradores";
            referencedColumns: ["id"];
          },
        ];
      };
      ia_analises: {
        Row: {
          caso_id: string;
          complementacao_necessaria: string | null;
          created_at: string;
          entrada: Json;
          id: string;
          provider: string;
          resultado: Database["public"]["Enums"]["ia_resultado"] | null;
          risco: string | null;
          tese_sugerida: string | null;
          user_id: string | null;
        };
        Insert: {
          caso_id: string;
          complementacao_necessaria?: string | null;
          created_at?: string;
          entrada?: Json;
          id?: string;
          provider?: string;
          resultado?: Database["public"]["Enums"]["ia_resultado"] | null;
          risco?: string | null;
          tese_sugerida?: string | null;
          user_id?: string | null;
        };
        Update: {
          caso_id?: string;
          complementacao_necessaria?: string | null;
          created_at?: string;
          entrada?: Json;
          id?: string;
          provider?: string;
          resultado?: Database["public"]["Enums"]["ia_resultado"] | null;
          risco?: string | null;
          tese_sugerida?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ia_analises_caso_id_fkey";
            columns: ["caso_id"];
            isOneToOne: false;
            referencedRelation: "casos_salario_maternidade";
            referencedColumns: ["id"];
          },
        ];
      };
      mensagens: {
        Row: {
          cliente_id: string;
          created_at: string;
          enviado_em: string | null;
          erro_detalhe: string | null;
          id: string;
          mensagem: string;
          status: Database["public"]["Enums"]["mensagem_status"];
          tentativas: number;
          tipo: Database["public"]["Enums"]["mensagem_tipo"];
          ultima_tentativa_em: string | null;
          user_id: string | null;
        };
        Insert: {
          cliente_id: string;
          created_at?: string;
          enviado_em?: string | null;
          erro_detalhe?: string | null;
          id?: string;
          mensagem: string;
          status?: Database["public"]["Enums"]["mensagem_status"];
          tentativas?: number;
          tipo?: Database["public"]["Enums"]["mensagem_tipo"];
          ultima_tentativa_em?: string | null;
          user_id?: string | null;
        };
        Update: {
          cliente_id?: string;
          created_at?: string;
          enviado_em?: string | null;
          erro_detalhe?: string | null;
          id?: string;
          mensagem?: string;
          status?: Database["public"]["Enums"]["mensagem_status"];
          tentativas?: number;
          tipo?: Database["public"]["Enums"]["mensagem_tipo"];
          ultima_tentativa_em?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "mensagens_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
        ];
      };
      login_audit: {
        Row: {
          created_at: string;
          evento: string;
          id: string;
          user_agent: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          evento: string;
          id?: string;
          user_agent?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          evento?: string;
          id?: string;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_admin: {
        Args: {
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      agenda_status: "agendado" | "concluido" | "cancelado";
      agenda_tipo: "atendimento" | "protocolo" | "audiencia" | "prazo" | "retorno" | "cobranca";
      app_role: "admin" | "juridico" | "comercial" | "operacional" | "crm_comercial";
      contrato_status: "rascunho" | "enviado" | "assinado";
      documento_status: "pendente" | "recebido" | "rejeitado" | "aprovado";
      followup_status: "pendente" | "executado" | "cancelado";
      followup_tipo: "whatsapp" | "ligacao" | "email";
      ia_resultado: "viavel" | "nao_viavel" | "inconclusivo";
      mensagem_status: "fila" | "enviado" | "erro";
      mensagem_tipo: "whatsapp" | "sms" | "email";
      tarefa_prioridade: "baixa" | "media" | "alta" | "urgente";
      tarefa_status: "pendente" | "em_andamento" | "concluida" | "cancelada";
      categoria_segurada: "clt" | "mei" | "facultativa" | "desempregada" | "rural" | "individual";
      lead_priority: "baixa" | "media" | "alta" | "urgente";
      lead_temperature: "frio" | "morno" | "quente";
      pipeline_stage:
        | "lead_novo"
        | "em_atendimento"
        | "qualificado"
        | "aguardando_documentos"
        | "analise_juridica"
        | "contrato_enviado"
        | "contrato_assinado"
        | "nao_fechou"
        | "followup"
        | "nao_qualificado";
      sm_pipeline_stage:
        | "lead_novo"
        | "qualificacao"
        | "viabilidade"
        | "aguardando_documentos"
        | "contrato_enviado"
        | "contrato_assinado"
        | "analise_juridica"
        | "requerimento_desenvolvimento"
        | "protocolo_realizado"
        | "em_analise_inss"
        | "exigencia"
        | "recurso_administrativo"
        | "concedido"
        | "indeferido"
        | "judicial_inicial"
        | "aguardando_sentenca"
        | "judicial_recurso"
        | "cumprimento"
        | "implantacao"
        | "pagamento"
        | "honorarios"
        | "arquivado";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      agenda_status: ["agendado", "concluido", "cancelado"],
      agenda_tipo: ["atendimento", "protocolo", "audiencia", "prazo", "retorno", "cobranca"],
      app_role: ["admin", "juridico", "comercial", "operacional", "crm_comercial"],
      contrato_status: ["rascunho", "enviado", "assinado"],
      documento_status: ["pendente", "recebido", "rejeitado", "aprovado"],
      followup_status: ["pendente", "executado", "cancelado"],
      followup_tipo: ["whatsapp", "ligacao", "email"],
      ia_resultado: ["viavel", "nao_viavel", "inconclusivo"],
      mensagem_status: ["fila", "enviado", "erro"],
      mensagem_tipo: ["whatsapp", "sms", "email"],
      tarefa_prioridade: ["baixa", "media", "alta", "urgente"],
      tarefa_status: ["pendente", "em_andamento", "concluida", "cancelada"],
      categoria_segurada: ["clt", "mei", "facultativa", "desempregada", "rural", "individual"],
      lead_priority: ["baixa", "media", "alta", "urgente"],
      lead_temperature: ["frio", "morno", "quente"],
      pipeline_stage: [
        "lead_novo",
        "em_atendimento",
        "qualificado",
        "aguardando_documentos",
        "analise_juridica",
        "contrato_enviado",
        "contrato_assinado",
        "nao_fechou",
        "followup",
        "nao_qualificado",
      ],
      sm_pipeline_stage: [
        "lead_novo",
        "qualificacao",
        "viabilidade",
        "aguardando_documentos",
        "contrato_enviado",
        "contrato_assinado",
        "analise_juridica",
        "requerimento_desenvolvimento",
        "protocolo_realizado",
        "em_analise_inss",
        "exigencia",
        "recurso_administrativo",
        "concedido",
        "indeferido",
        "judicial_inicial",
        "aguardando_sentenca",
        "judicial_recurso",
        "cumprimento",
        "implantacao",
        "pagamento",
        "honorarios",
        "arquivado",
      ],
    },
  },
} as const;
