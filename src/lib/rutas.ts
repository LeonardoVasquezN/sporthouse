// Los archivos estáticos no admiten /socios/<id>: el id viaja como parámetro.
export const rutaFicha = (id: string) => `/socios/ficha?id=${id}`;
export const rutaEditar = (id: string) => `/socios/editar?id=${id}`;
