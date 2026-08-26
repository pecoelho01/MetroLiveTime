import type { Metadata } from "next";
import Link from "next/link";
import "@/app/legal.css";

export const metadata: Metadata = { title: "Privacidade" };

export default function PrivacyPage() {
  return (
    <main className="shell legal-page">
      <section className="results visible">
        <div className="section-heading">
          <p className="eyebrow">Informação legal</p>
          <h1>Política de privacidade</h1>
        </div>

        <div className="legal-copy">
          <p>Última atualização: 26 de agosto de 2026.</p>

          <section>
            <h2>Notificações do site e PWA</h2>
            <p>
              Quando ativas alertas no site, o MetroLiveTime guarda um
              identificador aleatório desta instalação, a subscrição Web Push
              fornecida pelo browser e as linhas selecionadas. Não é guardado
              o endereço IP nem o user agent na base de dados de subscrições.
            </p>
            <p>
              Podes desativar os alertas ou remover completamente a subscrição
              deste browser em Definições. Subscrições expiradas ou recusadas
              pelo serviço Push são automaticamente desativadas.
            </p>
          </section>

          <section>
            <h2>Notificações da aplicação móvel</h2>
            <p>
              Quando ativas alertas de linhas, o MetroLiveTime guarda um
              identificador aleatório da instalação, o token de notificações
              fornecido pela Expo e as linhas selecionadas. Estes dados são
              usados apenas para enviar avisos quando um problema começa ou é
              resolvido.
            </p>
            <p>
              Podes desativar os alertas nas definições da aplicação. Tokens
              que deixem de ser aceites pelo serviço de notificações são
              automaticamente desativados.
            </p>
          </section>

          <section>
            <h2>Pesquisa de destinos</h2>
            <p>
              Quando escreves um destino, o MetroLiveTime envia o texto da
              pesquisa à Google Places através do seu próprio servidor. A
              Google devolve sugestões de locais e, depois de uma seleção, a
              morada e as coordenadas necessárias para calcular a viagem.
            </p>
            <p>
              A pesquisa utiliza um identificador temporário de sessão. O
              MetroLiveTime não guarda em cache nem mantém um histórico dos
              resultados Google Places.
            </p>
          </section>

          <section>
            <h2>Segurança e prevenção de abuso</h2>
            <p>
              O endereço de rede associado ao pedido pode ser processado
              temporariamente em memória para limitar o número de pesquisas.
              Este controlo expira automaticamente e não é usado para criar um
              perfil do utilizador.
            </p>
          </section>

          <section>
            <h2>Serviços externos</h2>
            <p>
              A utilização da pesquisa está sujeita à{" "}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
                Política de Privacidade da Google
              </a>
              . O envio de alertas móveis utiliza os serviços de notificações
              da Expo e das plataformas Apple ou Google. O Web Push utiliza o
              serviço Push escolhido pelo browser. Em produção, a
              infraestrutura pode também recolher métricas
              técnicas agregadas para diagnosticar desempenho e falhas.
            </p>
          </section>

          <section>
            <h2>Contacto</h2>
            <p>
              Para questões sobre privacidade, escreve para{" "}
              <a href="mailto:pmcoelho406@gmail.com">pmcoelho406@gmail.com</a>.
            </p>
          </section>

          <Link className="legal-copy__back" href="/">Voltar ao MetroLiveTime</Link>
        </div>
      </section>
    </main>
  );
}
