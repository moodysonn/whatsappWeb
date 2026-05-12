import { supabase } from "../supabase/cliente";

export async function enviarMensaje(texto, idEmisor, idReceptor, tipo="texto", urlArchivo=null){
    
    const {data: datos,error}=await supabase
        .from("mensajes")
        .insert([{texto:texto, emisor_id:idEmisor, receptor_id:idReceptor, leido:false, tipo:tipo, url_archivo:urlArchivo}])
        .select();
    
    if(error){
        console.error("Error al enviar mensaje: ",error);
        return null;
    }

    return datos[0];
}

export async function subirAudio(blobAudio){
    
    const nombreArchivo=`audio_${Date.now()}.webm`;
    const{error}=await supabase.storage
        .from("audios")
        .upload(nombreArchivo,blobAudio,{contentType:"audio/webm", cacheControl:"3600", upsert:false});

    if(error){
        return null;
    }

    const resultadoUrlPublica=supabase.storage.from("audios").getPublicUrl(nombreArchivo);
    return resultadoUrlPublica.data.publicUrl;
}

export async function subirAdjunto(archivo){
    
    const extension=archivo.name.split(".").pop();
    const nombreAleatorio=`${Date.now()}_${Math.random().toString(36).substring(2,7)}.${extension}`;
    
    const {error}=await supabase.storage
        .from("adjuntos")
        .upload(nombreAleatorio, archivo, {cacheControl:"3600", upsert:false});
    
    if(error){
        return null;
    }

    const resultadoUrlPublica=supabase.storage.from("adjuntos").getPublicUrl(nombreAleatorio);
    return resultadoUrlPublica.data.publicUrl;
}

export async function obtenerMensajesChat(miId, idOtroUsuario){
    
    const query=`and(emisor_id.eq.${miId},receptor_id.eq.${idOtroUsuario}),and(emisor_id.eq.${idOtroUsuario},receptor_id.eq.${miId})`;

    const {data: datos, error}=await supabase
        .from("mensajes")
        .select("*")
        .or(query)
        .order("created_at",{ascending:true});

    if(error){
        return [];
    }

    return datos;
}

export async function marcarMensajesLeidos(idsMensajes){
    
    if(!idsMensajes||idsMensajes.length===0){
        return;
    }

    await supabase
        .from("mensajes")
        .update({leido:true})
        .in("id",idsMensajes);
}

export function suscribirseAMensajes(funcionRetorno){
    
    return supabase
        .channel("mensajes_publicos")
        .on("postgres_changes", {event:"INSERT",schema:"public",table:"mensajes"}, (cargaUtil)=>{funcionRetorno(cargaUtil.new)})
        .subscribe();
}

export function desuscribirse(suscripcion){
    supabase.removeChannel(suscripcion)
}

export async function obtenerTodosMensajesUsuario(idUsuario){
    
    const{data:datos,error}=await supabase
        .from("mensajes")
        .select("*")
        .or(`emisor_id.eq.${idUsuario},receptor_id.eq.${idUsuario}`)
        .order("created_at",{ascending:true});

    if(error){
        return [];
    }

    return datos;
}

export async function borrarMensajesBD(mensajeId){
    try{
        const {error}=await supabase
        .from("mensajes")
        .delete()
        .eq("id",mensajeId)

        if(error){
            alert("Error al borrar el mensaje", error)
            return false
        }

        return true
    }
    catch(e){
        console.error("Excepción al borrar", e)
    }
}