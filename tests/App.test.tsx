// Testes de interface (jsdom): o app monta, o HUD mostra os KPIs, o slider
// muda a hora, os filtros funcionam e a tabela lista os prédios.
// O WebGL não existe no jsdom: a cena mostra o fallback gracioso (A10) e o
// resto do app continua funcionando — é exatamente o que este teste prova.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../src/App";
import { useCityStore } from "../src/lib/store";

beforeEach(() => {
  useCityStore.setState({
    hour: 12,
    playing: false,
    encoding: "consumo",
    nightMode: "auto",
    selectedId: null,
    typeFilter: new Set(),
    query: "",
    onlyAboveMean: false,
    showTable: false,
    cameraPreset: "aerea",
    cameraPresetNonce: 0,
  });
});

describe("App", () => {
  it("monta com título, KPIs e aviso de dados de exemplo", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /Cidade 3D/i })).toBeInTheDocument();
    // O rótulo aparece no badge do header e no rodapé.
    expect(screen.getAllByText(/Dados de exemplo \(fictícios\)/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Consumo total/)).toBeInTheDocument();
    expect(screen.getByText(/Ocupação média/)).toBeInTheDocument();
    expect(screen.getByText(/Pico do dia/)).toBeInTheDocument();
  });

  it("sem WebGL mostra o fallback da cena e NÃO quebra o resto", () => {
    render(<App />);
    expect(screen.getByText(/Visualização 3D indisponível neste navegador/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Hora do dia/)).toBeInTheDocument();
  });

  it("o slider muda a hora e o relógio acompanha", () => {
    render(<App />);
    const slider = screen.getByLabelText(/Hora do dia/) as HTMLInputElement;
    expect(slider.value).toBe("12");
    fireEvent.change(slider, { target: { value: "20" } });
    expect(slider.value).toBe("20");
    expect(screen.getByText("20:00")).toBeInTheDocument();
  });

  it("o botão de reproduzir alterna o estado de reprodução", () => {
    render(<App />);
    const play = screen.getByLabelText(/Reproduzir o dia/);
    fireEvent.click(play);
    expect(screen.getByLabelText(/Pausar o dia/)).toBeInTheDocument();
  });

  it("trocar o modo de codificação muda a legenda", () => {
    render(<App />);
    expect(screen.getByText(/Altura = consumo \(kW\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ocupação" }));
    expect(screen.getByText(/Altura = ocupação \(%\)/)).toBeInTheDocument();
  });

  it("a tabela abre, lista os 24 prédios e seleciona um ao clicar", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tabela de prédios/ }));
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows.length).toBe(25); // cabeçalho + 24 prédios
    expect(screen.getByText("Torre Norte")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Torre Norte"));
    // O painel lateral passa a mostrar o detalhe do prédio.
    expect(screen.getByText(/Consumo por m²/)).toBeInTheDocument();
  });

  it("a busca filtra a tabela", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tabela de prédios/ }));
    const search = screen.getByLabelText(/Buscar prédio por nome ou tipo/);
    fireEvent.change(search, { target: { value: "shopping" } });
    expect(screen.getByText("Shopping Carmo")).toBeInTheDocument();
    expect(screen.queryByText("Torre Norte")).not.toBeInTheDocument();
  });

  it("o filtro por tipo reduz a tabela", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tabela de prédios/ }));
    fireEvent.click(screen.getByRole("button", { name: "Hospital" }));
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows.length).toBe(3); // cabeçalho + 2 hospitais
    // O nome também aparece no KPI "Maior consumo" — escopo à tabela.
    expect(within(table).getByText("Centro Médico Carmo")).toBeInTheDocument();
    expect(within(table).getByText("Clínica Sul")).toBeInTheDocument();
  });

  it("o filtro 'só acima da média' reduz a tabela", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tabela de prédios/ }));
    fireEvent.click(screen.getByLabelText(/Só acima da média/));
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.length).toBeLessThan(25);
  });

  it("selecionar um prédio mostra o gráfico horário com a hora atual", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Ver tabela de prédios/ }));
    fireEvent.click(screen.getByText("Hotel Palácio"));
    expect(screen.getByText(/Consumo e ocupação ao longo do dia/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Hotel Palácio/ })).toBeInTheDocument();
  });
});
