import { useRef, useState } from "react";
import { X, Megaphone, ImagePlus, Trash2, Check, AlertTriangle } from "lucide-react";
import { checkWord } from "@/app/utils/moderation";
import type { PostMedia } from "@/app/types";

const MAX_MEDIA_MB = 50;

export function CoordinatorPostModal({ onClose, onPublish }: { onClose:()=>void; onPublish:(body:string, media?:PostMedia)=>void }) {
  const [body, setBody] = useState("");
  const [media, setMedia] = useState<PostMedia|null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const pickFile = (file?: File) => {
    if (!file) return;
    const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : null;
    if (!kind) { setError("Escolha uma imagem ou um vídeo."); return; }
    if (file.size > MAX_MEDIA_MB * 1024 * 1024) { setError(`O arquivo passa de ${MAX_MEDIA_MB} MB.`); return; }
    if (media) URL.revokeObjectURL(media.url);
    setMedia({ url:URL.createObjectURL(file), kind, name:file.name });
    setError("");
  };

  const removeMedia = () => {
    if (media) URL.revokeObjectURL(media.url);
    setMedia(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const publish = () => {
    const blocked = checkWord(body);
    if (blocked) { setError(`A palavra "${blocked}" não é permitida.`); return; }
    if (!body.trim() && !media) return;
    onPublish(body.trim(), media ?? undefined);
    setDone(true);
    setTimeout(onClose, 1200);
  };

  if (done) return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-card rounded-3xl p-10 flex flex-col items-center gap-3 shadow-2xl"><div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center"><Check className="w-8 h-8 text-green-600" /></div><p className="font-black text-foreground text-lg">Comunicado publicado!</p></div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-card rounded-t-3xl sm:rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1a5276]/10 rounded-xl flex items-center justify-center"><Megaphone className="w-5 h-5 text-[#1a5276]" /></div>
            <div><h3 className="font-black text-foreground">Novo comunicado</h3><p className="text-xs text-muted-foreground">Aparece no feed de todas as turmas</p></div>
          </div>
          <button onClick={onClose} aria-label="Fechar"><X className="w-5 h-5 text-muted-foreground" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <textarea
            autoFocus
            className="w-full rounded-xl border border-border bg-input-background px-4 py-3 text-sm outline-none resize-none focus:ring-2 focus:ring-primary/40"
            rows={4}
            placeholder="Ex: Reunião de pais na sexta-feira, às 19h, no auditório."
            value={body}
            onChange={e => { setBody(e.target.value); setError(""); }}
          />

          {media ? (
            <div className="relative rounded-xl overflow-hidden border border-border bg-muted">
              {media.kind==="image"
                ? <img src={media.url} alt={media.name} className="w-full max-h-64 object-contain" />
                : <video src={media.url} controls playsInline className="w-full max-h-64 bg-black" />}
              <button onClick={removeMedia} aria-label="Remover mídia" className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center hover:bg-black/80"><Trash2 className="w-4 h-4 text-white" /></button>
              <p className="px-3 py-2 text-xs text-muted-foreground truncate bg-card border-t border-border">{media.name}</p>
            </div>
          ) : (
            <button onClick={() => fileInput.current?.click()} className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-4 text-muted-foreground text-sm hover:bg-muted/40 transition-colors">
              <ImagePlus className="w-4 h-4" /> Adicionar foto ou vídeo
            </button>
          )}
          <input ref={fileInput} type="file" accept="image/*,video/*" className="hidden" onChange={e => pickFile(e.target.files?.[0])} />

          {error && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2"><AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" /><p className="text-xs text-red-700 font-medium">{error}</p></div>}
        </div>

        <div className="flex-shrink-0 px-6 py-4 border-t border-border pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
          <button onClick={publish} disabled={!body.trim() && !media} className="w-full bg-primary text-white rounded-xl py-3 font-bold text-sm disabled:opacity-40 hover:bg-[#085a30] transition-colors">Publicar comunicado →</button>
        </div>
      </div>
    </div>
  );
}
