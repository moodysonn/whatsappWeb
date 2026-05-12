import { useState, useRef, useEffect } from "react";
import EmojiPicker from "emoji-picker-react";
import { subirAudio, subirAdjunto } from "../../servicios/servicioMensajes";

function BarraEscritura({ alEnviar }) {

    const [texto, setTexto] = useState("")
    const [mostrarEmojis, setMostrarEmojis] = useState(false)

    const [grabando, setGrabando] = useState(false)
    const [tiempoGrabacion, setTiempoGrabacion] = useState(0)
    const refGrabadora = useRef(null)
    const refFragmentosAudio = useRef([])
    const refIntervalo = useRef(null)

    const refContenedorEmojis = useRef(null)
    const refBotonEmoji = useRef(null)

    useEffect(() => {

        function manejarClicFuera(evento) {

            if (refContenedorEmojis.current && !refContenedorEmojis.current.contains(evento.target)) {

                if (refBotonEmoji && !refBotonEmoji.current.contains(evento.target)) {
                    setMostrarEmojis(false)
                }
            }
        }

        document.addEventListener("mousedown", manejarClicFuera)
        return function () { document.removeEventListener("mousedown", manejarClicFuera) }

    }, [])

    useEffect(() => {
        return function () { clearInterval(refIntervalo.current) }
    }, [])

    function manejarEnvioTexto(evento) {

        evento?.preventDefault()

        if (texto.trim()) {
            alEnviar(texto, "texto")
            setTexto("")
            setMostrarEmojis(false)
        }
    }

    async function iniciarGrabacion() {
        try {
            const flujoAudio = await navigator.mediaDevices.getUserMedia({ audio: true })
            refGrabadora.current = new MediaRecorder(flujoAudio)
            refFragmentosAudio.current = []
            refGrabadora.current.ondataavailable = (e) => refFragmentosAudio.current.push(e.data)
            refGrabadora.current.start()
            setGrabando(true)
            setTiempoGrabacion(0)
            refIntervalo.current = setInterval(() => setTiempoGrabacion(t => t + 1), 1000)
        }
        catch {
            alert("Error al acceder al micrófono")
        }
    }

    async function finalizarYEnviarAudio() {

        if (refGrabadora.current && grabando) {

            refGrabadora.current.onstop = async () => {
                const blobAudio = new Blob(refFragmentosAudio.current, { type: "audio/webm" })
                const urlPublica = await subirAudio(blobAudio)

                if (urlPublica) {
                    const mins = Math.floor(tiempoGrabacion / 60)
                    const segs = tiempoGrabacion % 60
                    alEnviar(`${mins}:${segs < 10 ? "0" : ""}${segs}`, "audio", urlPublica)
                }
            }
            refGrabadora.current.stop()
            refGrabadora.current.stream.getTracks().forEach(e => e.stop())
            setGrabando(false)
            clearInterval(refIntervalo.current)
        }
    }

    function cancelarGrabacion() {
        if (refGrabadora.current && grabando) {
            refGrabadora.current.stop()
            refGrabadora.current.stream.getTracks().forEach(e => e.stop())
        }
        setGrabando(false)
        clearInterval(refIntervalo.current)
    }

    if (grabando) {

        return (

            <div className="min-h-[62px] bg-wa-panel-header px-4 py-2 items-center justify-between z-20 relative flex animate-pulse-soft">

                <div className="flex items-center text-red-500 gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="font-mono text-lg">{Math.floor(tiempoGrabacion / 60)}:{tiempoGrabacion % 60 < 10 ? "0" : ""}{tiempoGrabacion % 60}</span>
                </div>

                <div className="flex gap-4">
                    <button onClick={cancelarGrabacion} className="text-red-500 text-sm font-medium hover:underline uppercase tracking-wide">Cancelar</button>
                    <button onClick={finalizarYEnviarAudio} className="bg-[#0088cc] text-white p-2 rounded-full hover:shadow-md transition-all transform hover:scale-105 flex items-center justify-center w-10 h-10">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
                        </svg>
                    </button>
                </div>
            </div>
        )
    }

    return (

        <div className="min-h-[62px] bg-wa-panel-header px-4  py-2 flex items-center shrink-0 z-20 relative">

            {mostrarEmojis && (
                <div ref={refContenedorEmojis} className="absolute bottom-[70px] left-2 z-50 shadow-2xl rounded-lg overflow-hidden">
                    <EmojiPicker onEmojiClick={(d) => setTexto(t => t + d.emoji)} width={300} height={400} previewConfig={{ showPreview: false }} />
                </div>
            )}

            <button ref={refBotonEmoji} className="text-white mr-4 cursor-pointer hover:text-blue-400 transition-colors" onClick={() => setMostrarEmojis(!mostrarEmojis)}>
                <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                    <path d="M12 22.75C6.072 22.75 1.25 17.928 1.25 12S6.072 1.25 12 1.25 22.75 6.072 22.75 12 17.928 22.75 12 22.75Zm0-20C6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25s9.25-4.15 9.25-9.25S17.1 2.75 12 2.75Zm5.25 7.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM12 18a6 6 0 0 1-5.068-2.857.75.75 0 0 1 1.056-.884C8.615 14.78 10.229 15.5 12 15.5s3.385-.72 4.012-1.24a.75.75 0 1 1 .958 1.156A6 6 0 0 1 12 18Zm-5.25-7.75a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"></path>
                </svg>
            </button>

            <button className="text-white mr-4 cursor-pointer hover:text-blue-400 transition-colors" onClick={() => document.getElementById("input-adjuntar").click()}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"></path>
                </svg>
            </button>

            <input type="file" id="input-adjuntar" className="hidden" onChange={async (e) => {

                if (e.target.files[0]) {
                    const file = e.target.files[0]
                    const url = await subirAdjunto(file)

                    if (url) {
                        const esImg = file.type.startsWith("image/")
                        alEnviar(esImg ? "📷 Imagen" : file.name, esImg ? "imagen" : "archivo", url)
                    }
                }
            }} />

            <form onSubmit={manejarEnvioTexto} className="flex-1 flex items-center">
                <input type="text" placeholder="Escribe un mensaje..." className="w-full bg-white text-[#111b21] rounded-lg px-4 py-2 outline-none text-sm placeholder-[#667781]" value={texto} onChange={(e) => setTexto(e.target.value)} />
            </form>

            <button className="text-white ml-4 cursor-pointer hover:text-blue-400 transition-colors" onClick={manejarEnvioTexto}>
                {texto.trim() ? (
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
                    </svg>
                ) : (
                    <svg onClick={iniciarGrabacion} viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                        <path d="M11.999 14.942c2.001 0 3.531-1.53 3.531-3.531V4.35c0-2.001-1.53-3.531-3.531-3.531S8.469 2.35 8.469 4.35v7.061c0 2.001 1.53 3.531 3.53 3.531Zm6.605-3.531a.75.75 0 0 0-1.5 0c0 2.793-2.29 5.093-5.105 5.093s-5.105-2.3-5.105-5.093a.75.75 0 0 0-1.5 0c0 3.395 2.585 6.22 5.855 6.551v2.541h-2.14a.75.75 0 0 0 0 1.5h5.78a.75.75 0 0 0 0-1.5h-2.14v-2.541c3.27-.331 5.855-3.156 5.855-6.551Z"></path>
                    </svg>
                )}
            </button>
        </div>
    )
}

export default BarraEscritura;