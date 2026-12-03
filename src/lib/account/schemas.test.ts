import { describe,it,expect } from 'vitest';
import { nicknameSchema,linkConfirmationSchema,requestStatus,authDestination,passwordSchema,emailSchema,profileSchema,totpCodeSchema,isSafeHttpsUrl } from './schemas';
const confirmation={kind:'link_confirm',server_id:'cobblesouls',event_id:'00000000-0000-4000-8000-000000000001',code:'CS-0123456789ABCDEF0123',player_uuid:'00000000-0000-4000-8000-000000000002',nickname:'Player_01',identity_mode:'offline',player_authenticated:true};
describe('Segurança das contas e vinculação',()=>{
 it('aceita nick Java de 3 a 16 caracteres, não espaços ou nomes maiores',()=>{expect(nicknameSchema.safeParse('abc').success).toBe(true);expect(nicknameSchema.safeParse('a'.repeat(16)).success).toBe(true);for(const n of ['ab','a'.repeat(17),'a b'])expect(nicknameSchema.safeParse(n).success).toBe(false);});
 it('só aceita confirmação com UUID e sessão autenticada dentro do servidor',()=>{expect(linkConfirmationSchema.safeParse(confirmation).success).toBe(true);expect(linkConfirmationSchema.safeParse({...confirmation,player_uuid:'Player_01'}).success).toBe(false);expect(linkConfirmationSchema.safeParse({...confirmation,player_authenticated:false}).success).toBe(false);});
 it('não confirma pelo nickname fornecido pelo navegador',()=>{expect(linkConfirmationSchema.safeParse({nickname:'Player_01'}).success).toBe(false);});
 it('expira o código exatamente em dez minutos',()=>{const start=Date.parse('2026-11-30T00:00:00Z');const r={used_at:null,cancelled_at:null,expires_at:new Date(start+600000).toISOString(),attempts:0};expect(requestStatus(r,start+599999)).toBe('pending');expect(requestStatus(r,start+600000)).toBe('expired');});
 it('bloqueia após cinco tentativas',()=>{const r={used_at:null,cancelled_at:null,expires_at:'2099-01-01T00:00:00Z',attempts:5};expect(requestStatus(r)).toBe('locked');expect(requestStatus({...r,attempts:4})).toBe('pending');});
 it('não reutiliza uma solicitação confirmada ou cancelada',()=>{const r={used_at:'2026-11-30',cancelled_at:null,expires_at:'2099-01-01',attempts:1};expect(requestStatus(r)).toBe('confirmed');expect(requestStatus({...r,used_at:null,cancelled_at:'2026-11-30'})).toBe('cancelled');});
 it('não redireciona login para sites externos',()=>{expect(authDestination('https://example.com')).toBe('/conta');expect(authDestination('//example.com')).toBe('/conta');expect(authDestination('/admin')).toBe('/admin');});
 it('exige senha forte com ao menos dez caracteres, letra e número',()=>{expect(passwordSchema.safeParse('abc123456').success).toBe(false);expect(passwordSchema.safeParse('abcdefghij').success).toBe(false);expect(passwordSchema.safeParse('1234567890').success).toBe(false);expect(passwordSchema.safeParse('Cobble2026').success).toBe(true);});
 it('rejeita URLs internas, credenciais embutidas e caracteres invisíveis no perfil',()=>{expect(isSafeHttpsUrl('https://crafthead.net/helm/DiZin/64')).toBe(true);expect(isSafeHttpsUrl('https://localhost/a.png')).toBe(false);expect(isSafeHttpsUrl('https://127.0.0.1/a.png')).toBe(false);expect(isSafeHttpsUrl('https://user:pass@example.com/a.png')).toBe(false);expect(profileSchema.safeParse({display_name:'Nome\u202EOculto',avatar_url:''}).success).toBe(false);expect(profileSchema.safeParse({display_name:'Treinador',avatar_url:''}).success).toBe(true);});
 it('aceita apenas código TOTP numérico de seis dígitos',()=>{expect(totpCodeSchema.safeParse('123456').success).toBe(true);expect(totpCodeSchema.safeParse('12345').success).toBe(false);expect(totpCodeSchema.safeParse('12345a').success).toBe(false);});
});

describe('Entrada de autenticação', () => {
 it('aceita e-mail com espaços externos e recusa endereços inválidos', () => {
   expect(emailSchema.parse('  jogador@example.com  ')).toBe('jogador@example.com');
   expect(emailSchema.safeParse('jogador@example.com outro@example.com').success).toBe(false);
 });
 it('preserva espaços da senha e recusa senhas maiores que o limite', () => {
   expect(passwordSchema.parse(' senha longa 1 ')).toBe(' senha longa 1 ');
   expect(passwordSchema.safeParse('a1'.repeat(65)).success).toBe(false);
 });
});
