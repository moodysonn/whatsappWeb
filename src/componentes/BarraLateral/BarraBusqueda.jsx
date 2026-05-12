function BarraBusqueda({ filtro, setFiltro }) {

    return (

        <div className="h-12 bg-wa-panel-header p-2 flex items-center border-b border-r border-wa-border shrink-0">

            <div className="bg-white/10 rounded-lg flex items-center w-full px-3 py-1">

                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" className="text-white/80 h-5 w-5 mr-3">
                    <path d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207 5.207 0 1 0-5.207 5.208 5.183 5.183 0 0 0 3.385-1.255l.221.22v.635l4.004 3.999 1.194-1.195-3.997-4.007Zm-4.808 0a3.605 3.605 0 1 1 0-7.21 3.605 3.605 0 0 1 0 7.21Z"></path>
                </svg>

                <input type="text" placeholder="Busca un chat" className="bg-transparent border-none outline-none text-white text-sm flex-1 placeholder-white/60" value={filtro} onChange={(evento) => setFiltro(evento.target.value)} />
            </div>
        </div>
    );
}

export default BarraBusqueda;