function CabeceraPerfil({ usuarioActual, siguienteUsuario, alCambiarUsuario }) {

    const nombreBoton = siguienteUsuario?.nombre || "...";
    const cargando = !siguienteUsuario;

    return (

        <div className="h-20 bg-wa-panel-header px-4 py-2 flex items-center shrink-0 border-b border-r border-wa-border">

            <div className="cursor-pointer shrink-0">
                <img src={usuarioActual?.avatar_url || "https://via.placeholder.com/150"} className="h-16  w-16 rounded-full object-cover" />
            </div>

            <div className="flex-1 flex justify-center items-center px-2">
                <button onClick={() => alCambiarUsuario()} disabled={cargando} className={`bg-white text-[#006699] hover:bg-[#002c44] hover:text-white font-semibold text-sm px-4 py-2 rounded shadow-md transition-all duration-200 whitespace-nowrap w-full mx-4 ${cargando ? "opacity-50 cursor-not-allowed" : ""}`}>
                    Cambiar a {nombreBoton}
                </button>
            </div>
        </div>
    );
}

export default CabeceraPerfil;