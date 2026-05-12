import ReproductorAudio from "./ReproductorAudio";

function Mensaje({ mensaje, alBorrar }) {

    const esMio = mensaje.enviadoPorMi

    return (

        <div className={`flex mb-[2px] ${esMio ? "justify-end" : "justify-start"}`}>

            <div className={`group relative max-w-[65%] rounded-lg pl-3 pr-2 py-1 shadow-sm text-sm flex flex-wrap items-end gap-x-2 ${esMio ? "bg-wa-outgoing rounded-tr-none" : "bg-wa-incoming rounded-tl-none"}`}>

                {esMio && (
                    <button onClick={() => alBorrar && alBorrar(mensaje.id)} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#111b21]/40 text-white flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hoveR:bg-[#111b21]/70 z-20" title="Borrar Mensaje">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"></path>
                        </svg>
                    </button>
                )}

                <div className="flex-1 min-w-[80px]">

                    {mensaje.tipo === "audio" ? (

                        <div className="py-1">
                            <ReproductorAudio url={mensaje.url_archivo} />
                        </div>

                    ) : mensaje.tipo === "imagen" ? (

                        <div className="py-1">

                            <img src={mensaje.url_archivo} className="rounded-lg max-w-full max-h-[300px] object-cover cursor-pointer" onClick={function () { return window.open(mensaje.url_archivo, "_blank") }} />

                            {mensaje.texto !== "📷 Imagen" && (
                                <p className="mt-1">{mensaje.texto}</p>
                            )}

                        </div>
                    ) : mensaje.tipo === "archivo" ? (
                        <div className="flex items-center gap-3 p-2 rounded-lg min-w-[220px] cursor-pointer transition-colors group"
                            onClick={async function () {
                                try {
                                    const respuesta = await fetch(mensaje.url_archivo)
                                    const blob = await respuesta.blob()
                                    const url = window.URL.createObjectURL(blob)
                                    const enlace = document.createElement("a")
                                    enlace.href = url
                                    enlace.download = mensaje.texto
                                    document.body.appendChild(enlace)
                                    enlace.click()
                                    window.URL.revokeObjectURL(url)
                                    enlace.remove()
                                }
                                catch {
                                    window.open(mensaje.url_archivo, "_blank")
                                }

                            }}>

                            <div className="bg-white p-2 rounded text-[#0088cc] shadow-sm relative">

                                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                                    <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"></path>
                                </svg>

                                <div className="absolute inset-0 flex items-center justify-center bg-black/5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg viewBox="0 0 24 24" width="16" height="16">
                                        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"></path>
                                    </svg>
                                </div>

                            </div>

                            <div className="flex flex-col overflow-hidden">

                                <span className="font-medium truncate text-wa-text-primary text-[14px] leading-tight">{mensaje.texto}</span>

                                <div className="flex items-center gap-1 mt-0.5">
                                    <span className="text-[10px] text-wa-text-secondary uppercase">{mensaje.url_archivo.split(".").pop().slice(0, 4)}</span>
                                </div>

                            </div>
                        </div>
                    ) : (
                        <span className="text-wa-text-primary leading-relaxed wrap-break-word whitespace-pre-wrap">{mensaje.texto}</span>
                    )}
                </div>

                <div className="flex items-center gap-1 self-end shrink-0 h-[1.3em] ml-auto">

                    <span className="text-[11px] text-wa-text-secondary leading-none translate-y-[2px]">{mensaje.hora}</span>

                    {esMio && (

                        <div className={`flex items-center ml-0 space-x-[2px] ${mensaje.leido ? "text-[#34b7f1]" : "text-[#8696a0]"}`}>
                            <svg viewBox="0 0 16 15" width="16" height="11" fill="currentColor" className="ml-1 translate-y-[2px]">
                                <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"></path>
                            </svg>
                        </div>
                    )}

                </div>
            </div>
        </div>
    )
}

export default Mensaje;