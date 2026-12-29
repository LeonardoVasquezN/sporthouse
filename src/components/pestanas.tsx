export const PESTANAS = "flex gap-6 overflow-x-auto border-b border-linea [scrollbar-width:none]";

export const pestana = (activa: boolean) =>
  `shrink-0 border-b-[3px] pt-2 pb-2.5 font-medium whitespace-nowrap transition-colors ${
    activa ? "border-rojo text-tinta" : "border-transparent text-gris hover:text-tinta"
  }`;
