import { useState, useRef, useEffect } from "react";

function ReproductorAudio({ url }) {

    const refAudio = useRef(null)
    const [reproduciendo, setReproduciendo] = useState(false)
    const [progreso, setProgreso] = useState(0)
    const [duracion, setDuracion] = useState(0)
    const [tiempoActual, setTiempoActual] = useState(0)

    useEffect(() => {

        const audio = refAudio.current

        if (!audio) {
            return
        }

        function actualizar() {
            if (audio.duration) {
                setProgreso((audio.currentTime / audio.duration) * 100)
                setTiempoActual(audio.currentTime)
            }
        }

        function cargarMetadatos() {
            setDuracion(audio.duration)
        }

        function finalizar() {
            setReproduciendo(false)
            setProgreso(0)
            setTiempoActual(0)
        }

        audio.addEventListener("timeupdate", actualizar)
        audio.addEventListener("loadedmetadata", cargarMetadatos)
        audio.addEventListener("ended", finalizar)

        return () => {
            audio.removeEventListener("timeupdate", actualizar)
            audio.removeEventListener("loadedmetadata", cargarMetadatos)
            audio.removeEventListener("ended", finalizar)
        }
    }, []);

    function alternar() {

        if (reproduciendo) {
            refAudio.current.pause()
        }
        else {
            refAudio.current.play()
        }
        setReproduciendo(!reproduciendo)
    }

    function formatear(secs) {

        if (!secs) {
            return "0:00"
        }

        const mins = Math.floor(secs / 60)
        const s = Math.floor(secs % 60)

        return mins + ":" + (s < 10 ? "0" : "") + s
    }

    return (

        <div className="flex items-center gap-2 p-1 min-w-[220px] h-10 pr-2">

            <audio ref={refAudio} src={url} preload="metadata"></audio>

            <button onClick={alternar} className="shrink-0 w-8 h-8 flex items-center justify-center  bg-wa-text-secondary/20 rounded-full text-wa-text-secondary hover:bg-wa-text-secondary/30 transition-colors">

                {reproduciendo ? (

                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path>
                    </svg>

                ) : (

                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" className="ml-0.5">
                        <path d="M8 5v14l11-7z"></path>
                    </svg>

                )}
            </button>

            <span className="text-[13px] text-wa-text-secondary font-medium tabular-nums min-w-[32px] text-center shrink-0">{reproduciendo ? formatear(tiempoActual) : formatear(duracion)}</span>

            <div className="relative flex-1 h-1 bg-gray-500/30 rounded cursor-pointer group ml-1"

                onClick={(e) => {

                    const ancho = e.currentTarget.clientWidth
                    const clicX = e.nativeEvent.offsetX
                    const duracionTotal = refAudio.current.duration
                    refAudio.current.currentTime = (clicX / ancho) * duracionTotal

                }}>

                <div className="absolute h-full bg-[#0088cc] rounded" style={{ width: `${progreso}%` }}>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#0088cc] rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
            </div>
        </div>
    )

}

export default ReproductorAudio;