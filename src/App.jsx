import { useState, useEffect } from "react"
import CabeceraPerfil from "./componentes/BarraLateral/CabeceraPerfil"
import BarraBusqueda from "./componentes/BarraLateral/BarraBusqueda"
import ListaChats from "./componentes/BarraLateral/ListaChats"
import CabeceraChat from "./componentes/VentanaChat/CabeceraChat"
import ListaMensajes from "./componentes/VentanaChat/ListaMensajes"
import BarraEscritura from "./componentes/VentanaChat/BarraEscritura"
import { obtenerTodosUsuarios } from "./servicios/servicioUsuarios"
import { enviarMensaje, obtenerMensajesChat, marcarMensajesLeidos, suscribirseAMensajes, desuscribirse, obtenerTodosMensajesUsuario, borrarMensajesBD } from "./servicios/servicioMensajes"
import fondoChats from "./assets/fondoChats.png"
import iconoGuasapAzul from "./assets/iconoGuasapAzul.png"

function App() {

    const [usuarios, setUsuarios] = useState([])
    const [usuarioActual, setUsuarioActual] = useState(null)
    const [idChatActivo, setIdChatActivo] = useState(null)
    const [mensajesChat, setMensajesChat] = useState([])
    const [filtro, setFiltro] = useState("")
    const [listaContactos, setListaContactos] = useState([])
    const [busquedaChat, setBusquedaChat] = useState("")

    useEffect(() => {

        async function inicializar() {
            const usuarios = await obtenerTodosUsuarios()

            setUsuarios(usuarios)

            if (usuarios.length > 0 && !usuarioActual) {
                const alvaro = usuarios.find(u => u.nombre.toLowerCase().includes("álvaro"))
                const paco = usuarios.find(u => u.nombre.toLowerCase().includes("paco"))
                setUsuarioActual(alvaro || paco || usuarios[0])
            }
        }

        inicializar()

    }, [])

    useEffect(() => {

        if (!usuarioActual) {
            return
        }
        cargarBarraLateral()

    }, [usuarioActual, usuarios])

    async function cargarBarraLateral() {

        if (!usuarioActual) {
            return
        }

        const misMensajes = await obtenerTodosMensajesUsuario(usuarioActual.id)
        const otrosUsuarios = usuarios.filter(e => e.id !== usuarioActual.id)

        const contactosMapeados = otrosUsuarios.map(e => {
            const mensajesContacto = misMensajes.filter(m =>
                (String(m.emisor_id) === String(e.id) && String(m.receptor_id) === String(usuarioActual.id)) ||
                (String(m.emisor_id) === String(usuarioActual.id) && String(m.receptor_id) === String(e.id))
            )

            mensajesContacto.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

            const mensajesFormateados = mensajesContacto.map(m => ({ ...m, enviadoPorMi: m.emisor_id === usuarioActual.id, hora: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }))

            const mensajesNoLeidosDeContacto = misMensajes.filter(m => String(m.emisor_id) === String(e.id) && String(m.receptor_id) === String(usuarioActual.id) && !m.leido)

            const noLeidos = mensajesNoLeidosDeContacto.length

            console.log(`Contacto: ${e.nombre}, No Leídos: ${noLeidos}`)

            if (noLeidos > 0) {
                console.log("Mensajes no leídos detectados: ", mensajesNoLeidosDeContacto)
            }

            return {
                ...e, mensajes: mensajesFormateados, noLeidos: noLeidos, nombre: e.nombre, avatar: e.avatar_url || "https://via.placeholder.com/150"
            }
        })

        contactosMapeados.sort((a, b) => {
            const fechaA = a.mensajes.length > 0 ? new Date(a.mensajes[a.mensajes.length - 1].created_at) : new Date(0);
            const fechaB = b.mensajes.length > 0 ? new Date(b.mensajes[b.mensajes.length - 1].created_at) : new Date(0);
            return fechaB - fechaA;
        });

        setListaContactos(contactosMapeados)

    }

    useEffect(() => {

        if (usuarioActual && idChatActivo) {
            cargarMensajesActivos()
        }
        else {
            setMensajesChat([])
        }

    }, [usuarioActual, idChatActivo])

    async function cargarMensajesActivos() {

        if (!usuarioActual || !idChatActivo) {
            return
        }

        const mensajes = await obtenerMensajesChat(usuarioActual.id, idChatActivo)
        const mensajesFormateados = mensajes.map(e => ({ ...e, enviadoPorMi: e.emisor_id === usuarioActual.id, hora: new Date(e.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }))

        setMensajesChat(mensajesFormateados)

        const idsNoLeidos = mensajes.filter(e => e.receptor_id === usuarioActual.id && !e.leido).map(e => e.id)

        if (idsNoLeidos.length > 0) {
            await marcarMensajesLeidos(idsNoLeidos)
            cargarBarraLateral()
        }
    }

    useEffect(() => {

        if (!usuarioActual) {
            return
        }

        const suscripcion = suscribirseAMensajes(function (nuevoMensaje) {
            console.log("Nuevo mensaje recibido:", nuevoMensaje)
            cargarBarraLateral()

            if (idChatActivo && ((nuevoMensaje.emisor_id === idChatActivo && nuevoMensaje.receptor_id === usuarioActual.id) || (nuevoMensaje.emisor_id === usuarioActual.id && nuevoMensaje.receptor_id === idChatActivo))) {

                const mensajeFormateado = { ...nuevoMensaje, enviadoPorMi: nuevoMensaje.emisor_id === usuarioActual.id, hora: new Date(nuevoMensaje.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }

                setMensajesChat(function (previos) { return [...previos, mensajeFormateado] })

                if (nuevoMensaje.receptor_id === usuarioActual.id) {
                    marcarMensajesLeidos([nuevoMensaje.id])
                }
            }
        })

        return function () {
            if (suscripcion) {
                desuscribirse(suscripcion)
            }
        }
    }, [usuarioActual, idChatActivo])

    function cambiarUsuario() {

        const usuarioAlvaro = usuarios.find(u => u.nombre.toLowerCase().includes("alvaro") || u.nombre.toLowerCase().includes("álvaro"))
        const usuarioPaco = usuarios.find(u => u.nombre.toLowerCase().includes("paco"))

        if (!usuarioAlvaro || !usuarioPaco) {
            return
        }

        if (usuarioActual?.id === usuarioAlvaro.id) {
            setUsuarioActual(usuarioPaco)
        }
        else {
            setUsuarioActual(usuarioAlvaro)
        }
        setIdChatActivo(null)
    }

    async function enviar(texto, tipo = "texto", urlArchivo = null) {

        if (!usuarioActual || !idChatActivo) {
            return
        }

        await enviarMensaje(texto, usuarioActual.id, idChatActivo, tipo, urlArchivo)
    }

    async function borrarMensasje(mensajeId) {

        const borradoExitoso = await borrarMensajesBD(mensajeId)

        if (borradoExitoso) {
            setMensajesChat(e => e.filter(m => m.id !== mensajeId))
        }
    }

    const contactoActivo = listaContactos.find(e => e.id === idChatActivo)

    const contactosFiltrados = listaContactos.filter(e => e.nombre.toLowerCase().includes(filtro.toLowerCase()))

    const usuarioAlvaro = usuarios.find(u => u.nombre.toLowerCase().includes("alvaro") || u.nombre.toLowerCase().includes("álvaro"))
    const usuarioPaco = usuarios.find(u => u.nombre.toLowerCase().includes("paco"))

    const siguienteUsuario = usuarioActual?.id === usuarioAlvaro?.id ? usuarioPaco : usuarioAlvaro

    return (

        <div className="flex h-screen w-screen overflow-hidden bg-wa-dark-bg items-center justify-center">

            <div className="flex w-full h-full max-w-[1600px] xl:h-[95vh] xl:w-[90%]  shadow-lg overflow-hidden bg-white">

                <div className="w-[400px] flex flex-col bg-wa-sidebar-bg shrink-0">

                    <CabeceraPerfil usuarioActual={usuarioActual} siguienteUsuario={siguienteUsuario} alCambiarUsuario={cambiarUsuario} />
                    <BarraBusqueda filtro={filtro} setFiltro={setFiltro} />
                    <ListaChats contactos={contactosFiltrados} chatActivo={contactoActivo} alSeleccionarChat={(e) => setIdChatActivo(e.id)} />

                </div>

                <div className="flex-1 flex flex-col bg-wa-chat-bg relative min-w-0 z-10">

                    <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: `url(${fondoChats})`, backgroundRepeat: "no-repeat", backgroundSize: "cover", backgroundPosition: "center" }}></div>

                    {idChatActivo && contactoActivo ? (

                        <>
                            <CabeceraChat contacto={contactoActivo} busquedaChat={busquedaChat} setBusquedaChat={setBusquedaChat} />
                            <ListaMensajes mensajes={mensajesChat.filter(e => e.texto && e.texto.toLowerCase().includes(busquedaChat.toLowerCase()))} alBorrar={borrarMensasje} />
                            <BarraEscritura alEnviar={enviar} />
                        </>

                    ) : (

                        <div className="flex-1 flex flex-col items-center justify-center bg-[#f8f9fa] border-l border-wa-border text-center px-10 h-full">

                            <div className="mb-8">
                                <img src={iconoGuasapAzul} width="100" className="opacity-40" />
                            </div>

                            <div className="text-3xl font-light mb-4 text-wa-text-primary">WhatsApp Web</div>

                            <p className="text-sm leading-6">
                                Envía y recibe mensajes sin necesidad de tener tu teléfono conectado.<br />Intercambia entre <strong>Alvaro</strong> y <strong>Paco</strong> usando el botón superior.
                            </p>

                            <div className="mt-10 text-xs flex items-center gap-2">

                                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                                    <circle cx="12" cy="12" r="10"></circle>
                                </svg>
                                Cifrado de extremo a extremo

                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default App;