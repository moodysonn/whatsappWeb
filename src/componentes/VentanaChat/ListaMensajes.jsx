import { useEffect, useRef } from "react";
import Mensaje from "./Mensaje";

function ListaMensajes({ mensajes, alBorrar }) {

    const refContenedorScroll = useRef(null)

    useEffect(() => {

        if (refContenedorScroll.current) {
            refContenedorScroll.current.scrollTop = refContenedorScroll.current.scrollHeight
        }

    }, [mensajes])

    return (

        <div ref={refContenedorScroll} className="flex-1 overflow-auto p-4 custom-scrollbar z-10 flex flex-col">

            {mensajes.map((e) => (<Mensaje key={e.id} mensaje={e} alBorrar={alBorrar} />))}

        </div>
    )
}

export default ListaMensajes;