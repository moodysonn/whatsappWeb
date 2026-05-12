import { supabase } from "../supabase/cliente";

export async function obtenerTodosUsuarios() {
    
    const {data: datos, error}=await supabase
        .from("usuarios")
        .select("*")
        .order("nombre",{ascending:true});
    
    if(error){
        console.error("Error al obtener usuarios", error);
        return [];
    }

    return datos;
}

export async function obtenerUsuariosPorId(id) {
    
    const {data: datos, error}=await supabase
        .from("usuarios")
        .select("*")
        .eq("id",id)
        .single();

    if(error){
        console.error("Error al obtener usuario", error);
        return null;
    }
    
    return datos;
}