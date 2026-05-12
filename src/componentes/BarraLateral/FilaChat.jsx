function FilaChat({ contacto, alHacerClic, estaActivo }) {

    const ultimoMensaje = contacto.mensajes[contacto.mensajes.length - 1];

    return (

        <div onClick={() => alHacerClic()} className={`flex items-center p-3 cursor-pointer hover:bg-wa-sidebar-hover transition-colors border-b border-wa-border ${estaActivo ? "bg-[#e3f2fd]" : ""}`}>

            <img src={contacto.avatar} className="h-12 w-12 rounded-full object-cover mr-4" />

            <div className="flex-1 min-w-0">

                <div className="flex justify-between items-baseline mb-1">

                    <h3 className="text-wa-text-primary font-normal truncate">
                        {contacto.nombre}
                    </h3>

                    <span className={`text-xs ${contacto.noLeidos > 0 ? "text-[#0088cc] font-semibold" : "text-wa-text-secondary"}`}>
                        {ultimoMensaje?.hora}
                    </span>

                </div>

                <div className="flex justify-between items-center text-sm text-wa-text-secondary">

                    <div className="flex items-center w-full min-w-0">

                        {ultimoMensaje?.enviadoPorMi && (

                            <div className={`mr-1 flex items-center ${ultimoMensaje.leido ? "text-[#53bdeb]" : "text-[#8696a0]"}`}>

                                <svg viewBox="0 0 16 15" width="16" height="15" fill="currentColor">
                                    <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z" />
                                </svg>

                            </div>
                        )}

                        <span className="truncate flex-1 flex items-center gap-1">

                            {ultimoMensaje?.tipo === "audio" && (

                                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" className="text-wa-text-secondary/70">
                                    <path d="M11.999 14.942c2.001 0 3.531-1.53 3.531-3.531V4.35c0-2.001-1.53-3.531-3.531-3.531S8.469 2.35 8.469 4.35v7.061c0 2.001 1.53 3.531 3.53 3.531Zm6.605-3.531a.75.75 0 0 0-1.5 0c0 2.793-2.29 5.093-5.105 5.093s-5.105-2.3-5.105-5.093a.75.75 0 0 0-1.5 0c0 3.395 2.585 6.22 5.855 6.551v2.541h-2.14a.75.75 0 0 0 0 1.5h5.78a.75.75 0 0 0 0-1.5h-2.14v-2.541c3.27-.331 5.855-3.156 5.855-6.551Z" />
                                </svg>
                            )}

                            {ultimoMensaje?.tipo === "imagen" && ultimoMensaje?.texto !== "📷 Imagen" && "📷 "}
                            {ultimoMensaje?.tipo === "archivo" && "📄 "}
                            {ultimoMensaje?.texto}

                        </span>

                        {contacto.noLeidos > 0 && (
                            <span className="bg-[#0088cc] text-white rounded-full flex items-center justify-center px-1.5 ml-2 text-[11px] font-semibold h-5 min-w-[20px]">
                                {contacto.noLeidos}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FilaChat;