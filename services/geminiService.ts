import { GoogleGenAI } from "@google/genai";
import { Product, Movement } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateStockInsights = async (
  products: Product[],
  movements: Movement[]
): Promise<string> => {
  if (!apiKey) return "API Key não configurada. Não é possível gerar insights.";

  const lowStockItems = products.filter(p => p.quantity <= p.min_stock);
  const totalValue = products.reduce((acc, p) => acc + (p.quantity * p.cost_price), 0);
  
  const prompt = `
    Atue como um especialista sênior em gestão de cadeia de suprimentos e logística.
    Analise os seguintes dados do meu estoque e forneça um relatório curto, estratégico e acionável em Português (pt-BR).

    **Dados Gerais:**
    - Valor Total em Estoque: R$ ${totalValue.toFixed(2)}
    - Total de Produtos: ${products.length}
    - Produtos com Estoque Baixo: ${lowStockItems.length}

    **Produtos em Alerta (Baixo Estoque):**
    ${lowStockItems.map(p => `- ${p.name} (Atual: ${p.quantity}, Mín: ${p.min_stock})`).join('\n')}

    **Últimas 5 Movimentações:**
    ${movements.slice(0, 5).map(m => `- ${m.type}: ${m.quantity}x ${m.product_name} (${m.reason})`).join('\n')}

    **Instruções:**
    1. Identifique riscos imediatos de ruptura de estoque.
    2. Sugira ações para os produtos em alerta.
    3. Analise se há um padrão preocupante nas movimentações recentes.
    4. Mantenha o tom profissional e direto. Use formatação Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Não foi possível gerar insights no momento.";
  } catch (error) {
    console.error("Erro ao chamar Gemini API:", error);
    return "Erro ao conectar com a inteligência artificial. Verifique sua conexão ou chave de API.";
  }
};
