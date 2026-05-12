import { useState, useEffect } from "react";

function CabeceraChat({ contacto, busquedaChat, setBusquedaChat }) {

    const [estado, setEstado] = useState("en línea")

    useEffect(() => {
        const enlinea = Math.random() > 0.5

        if (enlinea) {
            setEstado("en línea")
        }
        else {
            const horas = Math.floor(Math.random() * 12) + 1
            const minutos = Math.floor(Math.random() * 60)
            const horaFormateada = `${horas}:${minutos < 10 ? "0" : ""}${minutos}`
            setEstado("última vez hoy a las " + horaFormateada)
        }
    }, [contacto]);


    return (

        <div className="h-16 bg-wa-panel-header px-4 py-2 flex items-center justify-between shrink-0 border-b border-wa-border z-20">

            <div className="flex items-center">
                <img src={contacto.avatar} className="h-10 w-10 rounded-full object-cover mr-4" />
                <div>
                    <h2 className="text-white text-base font-medium">{contacto.nombre}</h2>
                    <p className="text-white/70 text-xs">{estado}</p>
                </div>
            </div>

            {setBusquedaChat && (

                <div className="flex items-center bg-[#346e9b] border-b border-[#051013] focus-within:border-b-2 rounded-t-none rounded-b-sm px-3 py-1 ml-auto min-w-[200px] transition-all">

                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="mr-2">
                        <path d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207 5.207 0 1 0-5.207 5.208 5.183 5.183 0 0 0 3.385-1.255l.221.22v.635l4.004 3.999 1.194-1.195-3.997-4.007Zm-4.808 0a3.605 3.605 0 1 1 0-7.21 3.605 3.605 0 0 1 0 7.21Z"></path>
                    </svg>

                    <input type="text" placeholder="Buscar en el chat" value={busquedaChat} onChange={(e) => setBusquedaChat(e.target.value)} className="bg-transparent outline-none  text-white text-[14px] w-full placeholder-gray-200 pr-2" />

                    {busquedaChat && (
                        <button onClick={() => setBusquedaChat("")} className={`text-[#8696a0] hover:text-white text-lg pb-1 w-4 flex-shrink-0 transition-opacity ${busquedaChat ? "opacity-100 cursor-pointer" : "opacity-0 cursor-default pointer-events-none"}`} title="Borrar Búsqueda">&times;</button>
                    )}

                </div>
            )}
        </div>
    )
}

export default CabeceraChat;