export const CRUD_PAGINATOR_TEMPLATE =
  "FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport";

export const CRUD_CURRENT_PAGE_REPORT_TEMPLATE =
  "Mostrando {first} a {last} de {totalRecords} resultados";

export const CRUD_ROWS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

export function estadoChips(): {
  value: any;
  label: string;
}[] {
  return [
    { value: undefined, label: "Todos" },
    { value: true, label: "Activos" },
    { value: false, label: "Inactivos" },
  ];
}
