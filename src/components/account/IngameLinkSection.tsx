import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Link2, Unlink } from 'lucide-react';
import { toast } from 'sonner';
import { claimMinecraftCode, unlinkOwnMinecraft } from '@/lib/account/minecraft-link.functions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function IngameLinkSection({ linked }: { linked: boolean }) {
  const claim = useServerFn(claimMinecraftCode);
  const unlink = useServerFn(unlinkOwnMinecraft);
  const qc = useQueryClient();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  return <section className="soul-panel rounded-2xl p-6 sm:p-8 space-y-4">
    <h2 className="text-xl font-bold">{linked ? 'Desvincular Minecraft' : 'Código recebido no Minecraft'}</h2>
    <form className="space-y-4" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      setBusy(true); setMessage('');
      try {
        if (linked) {
          const result = await unlink({ data: 'DESVINCULAR' });
          if (result.status === 'reauthenticate') {
            setMessage('Saia e entre novamente. Confirme a desvinculação em até cinco minutos.'); return;
          }
          toast.success('Vínculo removido. Seu progresso no Minecraft foi preservado.');
        } else {
          const result = await claim({ data: value });
          if (result.status !== 'confirmed') {
            setMessage(result.status === 'rate_limited' ? 'Muitas tentativas. Aguarde quinze minutos.' : result.status === 'already_linked' ? 'Esta conta ou jogador já possui vínculo.' : 'Código inválido, expirado ou já utilizado.'); return;
          }
          toast.success('Conta Minecraft vinculada.');
        }
        setValue('');
        await qc.invalidateQueries({ queryKey: ['private-account'] });
      } catch { setMessage('Não foi possível confirmar. Confira o código e tente novamente.'); }
      finally { setBusy(false); }
    }}>
      <label className="block text-sm">{linked ? 'Digite DESVINCULAR para confirmar' : 'Código de vinculação'}
        <Input className="mt-2" maxLength={linked ? 11 : 23} autoComplete="off" value={value} onChange={e => setValue(e.target.value)} required pattern={linked ? 'DESVINCULAR' : 'CS-[A-Fa-f0-9]{20}'} />
      </label>
      <Button type="submit" variant={linked ? 'destructive' : 'default'} disabled={busy || (linked && value !== 'DESVINCULAR')}>
        {linked ? <Unlink size={16} /> : <Link2 size={16} />}{busy ? 'Confirmando…' : linked ? 'Confirmar desvinculação' : 'Confirmar código do jogo'}
      </Button>
      {message && <p role="alert" className="text-sm text-muted-foreground">{message}</p>}
    </form>
  </section>;
}