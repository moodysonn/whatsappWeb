import FilaChat from "./FilaChat";

function ListaChats({ contactos, chatActivo, alSeleccionarChat }) {

    return (

        <div className="flex-1 overflow-y-auto border-r border-wa-border bg-white custom-scrollbar">

            {contactos.length > 0 ? (
                contactos.map((e) => (<FilaChat key={e.id} contacto={e} estaActivo={chatActivo?.id === e.id} alHacerClic={() => alSeleccionarChat(e)} />))
            ) : (
                <div className="p-10 text-center text-wa-text-secondary text-sm">
                    No hay chats disponibles
                </div>
            )}
        </div>
    )
}

export default ListaChats;