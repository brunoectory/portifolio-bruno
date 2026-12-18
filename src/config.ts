/**
 * ============================================================
 *  CONFIGURAÇÃO DO PORTFÓLIO — edite só este arquivo
 * ============================================================
 *  1. displayName .... nome que aparece na vitrine
 *  2. whatsapp ....... número com DDI+DDD, só dígitos.
 *                      Ex.: "5515999999999". Vazio = o botão
 *                      monta a mensagem e oferece copiar.
 *  3. domain ......... domínio oficial quando existir.
 *                      Ex.: "brunoectory.com.br"
 *  4. prices ......... faixas "a partir de" (estimativa).
 *                      Deixe null para mostrar "pedir orçamento".
 * ============================================================
 */
export const config = {
  displayName: 'Bruno Ectory',
  role: 'Criação de sites e sistemas para pequenas empresas',
  city: 'Sorocaba e região · atendimento online',
  whatsapp: '5515991878527',
  domain: '',
  email: '',
  prices: {
    site: null as string | null, // ex.: 'a partir de R$ 1.200*'
    sistema: null as string | null, // ex.: 'a partir de R$ 3.000*'
    manutencao: null as string | null, // ex.: 'a partir de R$ 99/mês*'
  },
}
