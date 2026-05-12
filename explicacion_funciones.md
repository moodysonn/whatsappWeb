# Principales funciones implementadas en mi proyecto de WhatsApp Web

**Autor:** Álvaro Tena García  

En este documento voy a explicar las principales funciones que he implementado en mi proyecto.

Todo esto es para configurar el envío de archivos, audios, mensajes en tiempo real y la simulación del estado de conexión de los contactos, entre otras características. 

He omitido los "hooks" básicos de React (como "useState" o "useEffect") para centrarme exclusivamente en la lógica avanzada de la aplicación. 

A continuación, detallaré de forma rápida y concisa para qué nos sirve cada función, acompañándolo del fragmento de código real extraído de mis archivos, como evidencia de mi investigación y desarrollo.

---

## 1. Grabación y Manejo de Audio

### "navigator.mediaDevices.getUserMedia" y "MediaRecorder"
**Dónde lo aplicamos:** "BarraEscritura.jsx"

**¿Para qué lo hemos utilizado?** 
Para que el usuario pueda grabar notas de voz, necesitamos pedirle permiso al navegador para acceder a su micrófono y empezar a guardar su sonido.

**¿Cómo funciona en nuestro código?**
Llamamos a "getUserMedia({ audio: true })" para activar solo el micrófono, obteniendo un flujo continuo de voz. 

Luego, le pasamos este sonido a "new MediaRecorder", que se encarga automáticamente de ir empaquetándolo y guardándolo en un array (nuestros datos) mientras el usuario habla.

```javascript
// Archivo: BarraEscritura.jsx
async function iniciarGrabacion() {
    try {
        const flujoAudio = await navigator.mediaDevices.getUserMedia({ audio: true })
        refGrabadora.current = new MediaRecorder(flujoAudio)
        refFragmentosAudio.current = []
        refGrabadora.current.ondataavailable = (e) => refFragmentosAudio.current.push(e.data)
        refGrabadora.current.start()
        
        // ... comenzamos la grabación
    } catch {
        alert("Error al acceder al micrófono")
    }
}
```

### "setInterval" y "clearInterval"
**Dónde lo aplicamos:** "BarraEscritura.jsx"

**¿Para qué lo hemos utilizado?** 
Para mostrar en pantalla un cronómetro en vivo mientras el usuario graba un audio (ej. "0:01", "0:02"...).

**¿Cómo funciona en nuestro código?**
La función "setInterval" recibe un número y ejecuta nuestro código continuamente, cada vez que pasa ese tiempo. 

Le hemos dicho que ejecute la suma del cronómetro cada 1000 milisegundos (1 segundo exacto). 

Cuando terminamos de hablar, usamos "clearInterval" enviándole nuestra referencia para que el cronómetro se detenga.

```javascript
// Archivo: BarraEscritura.jsx. Dentro de 'iniciarGrabacion()'
// Ejecuta esta suma cada 1000 ms = 1 segundo
refIntervalo.current = setInterval(() => setTiempoGrabacion(t => t + 1), 1000)

// Archivo: BarraEscritura.jsx. Dentro de 'cancelarGrabacion()'
clearInterval(refIntervalo.current)
```

---

## 2. Gestión de Tiempo y Matemáticas

### "Math.random" y "Math.floor"
**Dónde lo aplicamos:** "CabeceraChat.jsx" y "ReproductorAudio.jsx"

**¿Para qué lo hemos utilizado?** 

Principalmente en dos sitios:

1. En la cabecera del chat, para inventarnos a qué hora se conectó por última vez nuestro contacto ("última vez hoy a las...").
2. En la reproducción música, para eliminar los milisegundos y mostrar los minutos y los segundos de manera clara.

**¿Cómo funciona en nuestro código?**
Usamos "Math.random()" para generar cifras al azar. 

Dado que esta función genera números con unos decimales gigantescos siempre usamos luego "Math.floor()", que lo que hace es redondear ese número grande para quedarnos únicamente con la cifra exacta. 

En el cronómetro de la música nos apoyamos también en el módulo "% 60" para rescatar solo los segundos sueltos finales.

```javascript
// Archivo: CabeceraChat.jsx
// Intentamos inventarnos horas y minutos al azar
const horas = Math.floor(Math.random() * 12) + 1
const minutos = Math.floor(Math.random() * 60)
const horaFormateada = `${horas}:${minutos < 10 ? "0" : ""}${minutos}`
setEstado("última vez hoy a las " + horaFormateada)
```

```javascript
// Archivo: ReproductorAudio.jsx
// Formateando minutos y segundos del reproductor sin decimales
function formatear(secs) {
    if (!secs) return "0:00"
    const mins = Math.floor(secs / 60)
    const s = Math.floor(secs % 60) 
    return mins + ":" + (s < 10 ? "0" : "") + s
}
```

---

## 3. Escuchar Eventos del Navegador

### "addEventListener" y "removeEventListener"
**Dónde lo aplicamos:** "BarraEscritura.jsx" y "ReproductorAudio.jsx"

**¿Para qué lo hemos utilizado?** 
Gracias a esta función podemos captar si un usuario toca algo de la pantalla. 

Nuestro mayor uso ha sido detectar presiones del ratón en la pantalla cuando el selector de emojis está abierto, para cerrárselo automáticamente.

**¿Cómo funciona en nuestro código?**
Añadimos una escucha a todo el "document" (la ventana en su conjunto), pasándole la palabra "mousedown" para indicarle qué clic físico queremos detectar. 

En nuestro caso le asociamos nuestra función "manejarClicFuera" para que corrobore si hemos clicado fuera de la barra de Emojis, y si es así cierre la pestaña. 

Siempre retiramos esto al abandonar la pantalla con "removeEventListener()" para evitar que el navegador siga escuchando y sobrecargue la memoria.

```javascript
// Archivo: BarraEscritura.jsx
useEffect(() => {
    function manejarClicFuera(evento) {
        if (refContenedorEmojis.current && !refContenedorEmojis.current.contains(evento.target)) {
            // Cerramos el panel de emojis si hacemos click fuera de él
            if (refBotonEmoji && !refBotonEmoji.current.contains(evento.target)) {
                setMostrarEmojis(false)
            }
        }
    }

    // El navegador "escucha" los clics principales en toda la página
    document.addEventListener("mousedown", manejarClicFuera)
    
    // Eliminamos la escucha al abandonar el componente
    return function () { document.removeEventListener("mousedown", manejarClicFuera) }
}, [])
```

---

## 4. Gestión y Descarga Virtual de Archivos

### "fetch", "Blob" y "URL.createObjectURL"
**Dónde lo aplicamos:** "Mensaje.jsx"

**¿Para qué lo hemos utilizado?** 
Para que, cuando el usuario haga clic en un archivo PDF o Word, se descargue y se guarde de forma automática e invisible en su carpeta de "Descargas" sin interrumpir abriéndose en medio de la pantalla ni soltando el código ilegible.

**¿Cómo funciona en nuestro código?**
Hacemos primero que la petición de internet ("fetch") alcance nuestro fichero guardado en la nube. 

Lo tomamos en formato (".blob()") y mediante una herramienta fantástica del navegador llamada "URL.createObjectURL()", simulamos una dirección propia en nuestra memoria local RAM de una descarga perfecta. 

Acto seguido le creamos a este archivo una etiqueta HTML "<a>" invisible designándole qué nombre llevará adjunto usando la propiedad "download", para que finalmente el programa clique por el usuario e inicie esa descarga en silencio al hacer el evento simular de ".click()".

```javascript
// Archivo: Mensaje.jsx
try {
    const respuesta = await fetch(mensaje.url_archivo)
    const blob = await respuesta.blob() // Convertimos al tipo fichero
    const url = window.URL.createObjectURL(blob) // Dirección local interna temporal generada

    const enlace = document.createElement("a")
    enlace.href = url
    enlace.download = mensaje.texto // Nombre que toma Windows
    document.body.appendChild(enlace)
    enlace.click() // Forzamos un clik nosotros
    
    window.URL.revokeObjectURL(url) // Reseteo y limpieza de la memoria temporal
    enlace.remove()
} catch {
    window.open(mensaje.url_archivo, "_blank")
}
```

---

## 5. Expresiones Lógicas en Base de Datos (Supabase)

Trabajamos directamente delegando consultas a nuestro sistema en la nube, usando sus sentencias.

### Actualizaciones e Inserciones Masivas ("update", "in", "or")
**Dónde lo aplicamos:** "servicios/servicioMensajes.js"

**¿Para qué lo hemos utilizado?** 
Para organizar las lecturas rápidas de un montón de mensajes en los dos bandos y actualizar a la vez los checks de visto de nuestro sistema, sin provocar un ataque a nuestra Base.

**¿Cómo funciona en nuestro código?**
Primero, usamos ".update({leido: true})" para indicar que vamos a marcar los mensajes como leídos. 

En lugar de hacerlo de uno en uno, le conectamos la función ".in()". 

A esta función le pasamos entera nuestra lista de IDs, y Supabase se encarga de actualizar el estado de todos esos mensajes de golpe.

Por otro lado, usamos ".or()" cuando queremos descargar todo el historial del chat. 
Nos permite hacer una búsqueda doble muy rápida para traer a la vez los mensajes que yo he enviado y los que me ha enviado la otra persona, juntándolos al instante en la pantalla.

```javascript
// Archivo: servicioMensajes.js
export async function marcarMensajesLeidos(idsMensajes){
    if(!idsMensajes||idsMensajes.length===0){
        return;
    }

    // UPDATE masivo a todas las ids de los leídos que entren al array
    await supabase
        .from("mensajes")
        .update({leido:true})
        .in("id",idsMensajes); 
}
```

### Canales De Tiempo Real ("channel", "on", "subscribe")
**Dónde lo aplicamos:** "servicios/servicioMensajes.js"

**¿Para qué lo hemos utilizado?** 
Es imprescindible usar esta función. Es la responsable de que los mensajes nuevos de la otra persona aparezcan en la pantalla al instante, sin que tengamos que darle a recargar la página en ningún momento.

**¿Cómo funciona en nuestro código?**
Primero abrimos una conexión de "túnel" en tiempo real al servidor usando ".channel('mensajes_publicos')". 

Luego enganchamos ".on()" para decirle a Supabase que se quede escuchando activamente y nos avise únicamente cuando ocurra una entrada mediante "INSERT" en la tabla "mensajes". 

Por último, extraemos esa información entrante de la función y conectamos todo llamando a ".subscribe()". Así aseguramos que los mensajes entren a nuestra pantalla de inmediato.

```javascript
// Archivo: servicioMensajes.js
export function suscribirseAMensajes(funcionRetorno){
    return supabase
        .channel("mensajes_publicos")
        // Oyente del túnel: "Avísame al inyectar nuevos mensajes hacia mi vista React"
        .on("postgres_changes", {event:"INSERT",schema:"public",table:"mensajes"}, (cargaUtil)=>{funcionRetorno(cargaUtil.new)})
        .subscribe(); 
}
```

---

## 6. Iconografía Vectorial (SVG y Path)

**Dónde lo aplicamos:** A lo largo de toda la aplicación (ej. "BarraBusqueda.jsx", "Mensaje.jsx", "FilaChat.jsx", etc.)

**¿Para qué lo hemos utilizado?** 
Los iconos normales (como los .png o .jpg) pueden perder calidad y verse pixelados si les hacemos zoom, además de pesar demasiado. 

He decidido usar código vectorial puro en HTML utilizando "<svg>". 
Estos iconos no dejan de ser unas simples instrucciones matemáticas transparentes, por lo que nos ofrecen una calidad y nitidez perfectas sea cual sea la pantalla. Además, si quisiéramos podemos cambiar su color o tamaño, modificando únicamente sus clases de CSS.

**¿Cómo funciona en nuestro código?**
Colocamos la etiqueta superior "<svg>", y dentro usamos "<path d="...">". 
Su atributo "d" nos permite realizar el dibujo exacto que queremos.

```jsx
// Archivo: BarraBusqueda.jsx (Ejemplo de icono vectorizado de Lupa)
<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" className="text-white/80 h-5 w-5 mr-3">
    {/* Dibuja de manera matemática toda la óptica de un cristal lupa y el agarre en base al parámetro 'd' */}
    <path d="M15.009 13.805h-.636l-.22-.219a5.184 5.184 0 0 0 1.256-3.386 5.207..."></path>
</svg>
```

---

## 7. Bibliografía Documentada de Investigación

Para el desarrollo avanzado de las funciones de esta aplicación, me he basado estrictamente en el consumo de documentaciones oficiales, foros de desarrolladores certificados y guías técnicas de alto nivel para garantizar las mejores prácticas de código:

### Documentación de APIs Nativas de Audio y Multimedia

1. **Mozilla Developer Network (MDN) - MediaStream Recording API:**  
   Información sobre la extracción de audio.  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/API/MediaStream_Recording_API/Using_the_MediaStream_Recording_API](https://developer.mozilla.org/es/docs/Web/API/MediaStream_Recording_API/Using_the_MediaStream_Recording_API)

2. **MDN Web Docs - Interfaz "getUserMedia()":**  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/API/MediaDevices/getUserMedia](https://developer.mozilla.org/es/docs/Web/API/MediaDevices/getUserMedia)

3. **MDN Web Docs - Objeto "MediaRecorder":**  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/API/MediaRecorder](https://developer.mozilla.org/es/docs/Web/API/MediaRecorder)

4. **MDN Web Docs - API de HTML5 "<audio>" y el método "timeupdate":**  
   Referencia sobre cómo animar la barra de progreso.  
   *Enlace:* [https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/timeupdate_event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/timeupdate_event)

### Interfaces de React y Renderizado de SVGs

5. **Documentación Oficial de React - Manipulación de Elementos y Refs ("useRef" / "useEffect"):**  
   Uso de referencias del DOM.  
   *Enlace:* [https://react.dev/learn/manipulating-the-dom-with-refs](https://react.dev/learn/manipulating-the-dom-with-refs)

6. **Guía Oficial de MDN sobre Gráficos Vectoriales SVG y el elemento "<path>":**  
   Guía sobre la creación de vectores e iconos.  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/SVG/Tutorial/Paths](https://developer.mozilla.org/es/docs/Web/SVG/Tutorial/Paths)

7. **Paquete Npm oficial - "emoji-picker-react":**  
   Librería externa para el teclado de Emojis.  
   *Repositorio en Github:* [https://github.com/ealush/emoji-picker-react](https://github.com/ealush/emoji-picker-react)

### Gestión de Ficheros Binarios en Memoria React y Forzado de Descargas

8. **Documentación Oficial Fetch API (MDN):**  
   Referencia de recuperación de archivos externos en red.  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/API/Fetch_API/Using_Fetch](https://developer.mozilla.org/es/docs/Web/API/Fetch_API/Using_Fetch)

9. **MDN Web Docs - Objeto "Blob" en Javascript:**  
   Información sobre el formato binario de datos.  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/API/Blob](https://developer.mozilla.org/es/docs/Web/API/Blob)

10. **Generación Local con ".createObjectURL()" y Liberación de Basura de Memoria (".revokeObjectURL()"):**  
   Guía sobre cómo forzar descargas en el equipo del usuario.  
   *Enlace:* [https://developer.mozilla.org/es/docs/Web/API/URL/createObjectURL_static](https://developer.mozilla.org/es/docs/Web/API/URL/createObjectURL_static)

### Desarrollo Backend as a Service y Consultas Complejas (Supabase Docs)

11. **Guías Oficiales Supabase JavaScript Client - Modificaciones y Consultas en Lote:**  
   Actualizaciones masivas con bases de datos.  
   *Referencia IN:* [https://supabase.com/docs/reference/javascript/in](https://supabase.com/docs/reference/javascript/in)  
   *Referencia Update:* [https://supabase.com/docs/reference/javascript/update](https://supabase.com/docs/reference/javascript/update)

12. **Sintaxis PostgREST aplicada a Consultas Condicionales (".or"):**  
   Documentación para unir consultas simultáneas.  
   *Enlace:* [https://supabase.com/docs/reference/javascript/or](https://supabase.com/docs/reference/javascript/or)

13. **Subidas de Ficheros al Storage de Supabase (".upload()" y ".getPublicUrl()"):**  
   Referencia del guardado de archivos en la nube.  
   *Enlace:* [https://supabase.com/docs/reference/javascript/storage-from-upload](https://supabase.com/docs/reference/javascript/storage-from-upload)

### Programación Orientada a Eventos Asíncronos (WebSockets en Supabase)

14. **Arquitectura y Guía Base de Realtime Postgres Changes:**  
   Referencia de los túneles de comunicación en vivo.  
   *Enlace General de Arquitectura:* [https://supabase.com/docs/guides/realtime/postgres-changes](https://supabase.com/docs/guides/realtime/postgres-changes)
   
15. **Referencia Técnica del Suscriptor WebSockets Javascript:**  
   *Referencia Oficial "supabase.channel().on().subscribe()":* [https://supabase.com/docs/reference/javascript/subscribe](https://supabase.com/docs/reference/javascript/subscribe)
