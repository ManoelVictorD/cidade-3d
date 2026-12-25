// ESP-14 (ISTQB 4.2.3, 2026-12-25): tabela de decisão de
// consumptionClass. Condições: consumo válido, média válida e razão
// entre consumo e média nas faixas de até 0,5, entre 0,5 e 1,25, de
// 1,25 a 2 e de 2 para cima. Cobertura: 8/8 colunas viáveis.
import { describe, expect, it } from "vitest";
import { consumptionClass } from "../src/lib/model";

describe("tabela de decisão de consumptionClass (ESP-14)", () => {
  const colunas: Array<{ nome: string; kw: number; media: number; classe: string }> = [
    { nome: "bem abaixo da média", kw: 10, media: 100, classe: "baixo" },
    { nome: "fronteira exata de 0,5", kw: 50, media: 100, classe: "baixo" },
    { nome: "perto da média", kw: 100, media: 100, classe: "na média" },
    { nome: "fronteira exata de 1,25", kw: 125, media: 100, classe: "alto" },
    { nome: "acima da média sem ser crítico", kw: 150, media: 100, classe: "alto" },
    { nome: "fronteira exata de 2", kw: 200, media: 100, classe: "crítico" },
    { nome: "consumo não finito cai no neutro", kw: Number.NaN, media: 100, classe: "na média" },
    { nome: "média zero ou negativa cai no neutro", kw: 100, media: 0, classe: "na média" },
  ];

  for (const coluna of colunas) {
    it(coluna.nome, () => {
      expect(consumptionClass(coluna.kw, coluna.media)).toBe(coluna.classe);
    });
  }
});
