// Dados de exemplo até à ligação ao Supabase (Sprint 1). Empresas e NIF fictícios.
export type IvaRegime = "geral" | "transitorio" | "nao_sujeicao";
export type IiRegime = "geral" | "simplificado";

export type Empresa = {
  id: string;
  name: string;
  nif: string;
  ivaRegime: IvaRegime;
  iiRegime: IiRegime;
  activity: string;
  purpose: string;
  address: string;
  /** ISO aaaa-mm-dd */
  startDate: string;
};

export const IVA_REGIME_LABEL: Record<IvaRegime, string> = {
  geral: "Regime geral",
  transitorio: "Regime transitório",
  nao_sujeicao: "Não sujeição",
};

export const II_REGIME_LABEL: Record<IiRegime, string> = {
  geral: "Regime geral",
  simplificado: "Regime simplificado",
};

export const EMPRESAS: Empresa[] = [
  {
    id: "emp-1",
    name: "Kianda Comércio, Lda",
    nif: "5417038291",
    ivaRegime: "geral",
    iiRegime: "geral",
    activity: "Comércio por grosso de produtos alimentares",
    purpose: "Importação, comércio a grosso e a retalho de produtos alimentares e bens de consumo.",
    address: "Rua Comandante Gika, 112, Maianga, Luanda",
    startDate: "2019-03-04",
  },
  {
    id: "emp-2",
    name: "Mussulo Serviços, SA",
    nif: "5000418372",
    ivaRegime: "geral",
    iiRegime: "geral",
    activity: "Consultoria de gestão e fiscal",
    purpose: "Prestação de serviços de consultoria empresarial, contabilidade e fiscalidade.",
    address: "Av. 4 de Fevereiro, 45, Ingombota, Luanda",
    startDate: "2015-09-21",
  },
  {
    id: "emp-3",
    name: "Huíla Agro, Lda",
    nif: "5401127745",
    ivaRegime: "transitorio",
    iiRegime: "simplificado",
    activity: "Agricultura e produção pecuária",
    purpose: "Produção agrícola, criação de gado e comercialização dos respectivos produtos.",
    address: "Estrada da Tundavala, km 4, Lubango, Huíla",
    startDate: "2021-01-11",
  },
];
