import { useRef, useState } from "react";
import "./App.css";
import atendenteSprite from "./assets/atendente-idle.png";
import senhoraSprite from "./assets/cliente-senhora.png";
import homemSprite from "./assets/cliente-cara.png";
import bebeSprite from "./assets/cliente-mulher-bebe.png";
import frogSprite from "./assets/frog-prince.png";
import { chamarSenha, filaNormal, filaPreferencial, pegarSenha } from ".";
import Header from "./components/header/Header";

type ServiceType = "agendamento" | "consulta" | "exame";
type NextScreenType = "servico" | "atendimento" | "senha";

export default function App() {
  const [warning, setWarning] = useState<string>("");
  const [fila, setFila] = useState<(string | undefined)[]>();
  const [isFilaPreferencial, setIsFilaPreferencial] = useState<boolean>(true); //mostrar fila normal ou preferencial (boolean para poupar dados)

  let listaChamadosRef = useRef<string[]>([]);
  // const [, setUpdate] = useState<any>(); //apenas para atualizar componentes

  const [senhaOficial, setSenhaOficial] = useState<string>("");
  const [proximaTela, setProximaTela] = useState<NextScreenType>("servico");

  let chamaSenhaRef = useRef<boolean>(false);

  let senhaPreferencial: boolean = false;
  const [tipoSenha, setTipoSenha] = useState<ServiceType>("agendamento");

  let timerRef = useRef<any>(undefined);

  function mudarTela(
    proximaTela: NextScreenType,
    preferencial?: boolean,
    tipo?: ServiceType,
  ) {
    if (proximaTela == "atendimento") {
      setTipoSenha(tipo || "consulta");
    } else if (proximaTela == "senha") {
      senhaPreferencial = preferencial || senhaPreferencial;
      getSenha();
    }

    setProximaTela(proximaTela);
  }

  async function showFila(preferencial: boolean) {
    setIsFilaPreferencial(preferencial);
    getQueueFromHead(preferencial);
  }

  function getSenha(): void {
    setSenhaOficial(pegarSenha(senhaPreferencial, tipoSenha));

    getQueueFromHead(isFilaPreferencial);

    setTimeout(() => mudarTela("servico"), 2500);
  }

  function getQueueFromHead(preferencial: boolean): void {
    let currentNode = preferencial ? filaPreferencial.getHead() : filaNormal.getHead();
    let items: string[] = [];

    while (Object.keys(currentNode).length != 0) {
      items.push(currentNode.code);
      currentNode = currentNode.next;
    }

    setFila(items);
  }

  function timeout(delay: number) {
    return new Promise((res) => setTimeout(res, delay));
  }

  async function callSenha(isAuto: boolean) {
    chamaSenhaRef.current = true;

    let listaHolder = listaChamadosRef.current; //variavel normal para guardar useState com problema

    if (listaHolder.length > 4) {
      listaHolder = listaChamadosRef.current.slice(0, -1);
    }

    await timeout(100); //delay pra garantir que dá o tempo certo

    const senhaChamada = chamarSenha();
    if (senhaChamada) {
      if (!isAuto) {
        setWarning("");
      }
      listaChamadosRef.current = [senhaChamada.code, ...listaHolder];
    } else {
      // setWarning("");
      setWarning("Todas as senhas já foram chamadas.");
      clearTimeout(timerRef.current);
      timerRef.current = null;
      setTimeout(() => setWarning(""), 3000);
    }

    getQueueFromHead(isFilaPreferencial);

    if (isAuto && senhaChamada) {
      timerRef.current = setTimeout(() => callSenha(true), 3000);
    }

    // await timeout(1000);
    // chamaSenhaRef.current = false;
  }

  function callSenhaAuto(): void {
    setWarning("Chamando automaticamente...");
    callSenha(true);
  }

  return (
    <>
      <Header />
      <main>
        <div className="main-container">
          <div className="choice-back">
            <div className="choice-screen">
              {proximaTela == "servico" ? (
                <>
                  <h3>Escolha o tipo de serviço</h3>
                  <div className="button-container">
                    <button
                      onClick={() =>
                        mudarTela("atendimento", false, "agendamento")
                      }
                    >
                      Agendamento
                    </button>
                    <button
                      onClick={() =>
                        mudarTela("atendimento", false, "consulta")
                      }
                    >
                      Consulta
                    </button>
                    <button
                      onClick={() => mudarTela("atendimento", false, "exame")}
                    >
                      Exame
                    </button>
                  </div>
                </>
              ) : proximaTela == "atendimento" ? (
                <>
                  <h3>Escolha o tipo de atendimento</h3>
                  <div className="button-container">
                    <button onClick={() => mudarTela("senha", false)}>
                      Atendimento Normal
                    </button>
                    <button onClick={() => mudarTela("senha", true)}>
                      Atendimento Preferencial
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h4>Sua senha é</h4>
                  <h1>{senhaOficial}</h1>
                </>
              )}
            </div>
          </div>

          <div>
            <div className="queue-title">
              <h1>Fila de atendimento</h1>
              <div className="title-button-container">
                <button
                  onClick={() => showFila(false)}
                  className={
                    isFilaPreferencial
                      ? "queue-type-button"
                      : "queue-type-button selected"
                  }
                >
                  Normal
                </button>
                <button
                  onClick={() => showFila(true)}
                  className={
                    isFilaPreferencial
                      ? "queue-type-button selected"
                      : "queue-type-button"
                  }
                >
                  Preferencial
                </button>
              </div>
            </div>
            <br />↓ Início
            {fila ? (
              <ul>
                {fila.map((pessoa, idx) => (
                  <>
                    <li className="queue-item" key={idx}>
                      <p>
                        {pessoa && pessoa[0] == "N" ? "Normal" : "Preferencial"}{" "}
                        |{" "}
                        {pessoa && pessoa[1] == "A"
                          ? "Agend."
                          : pessoa && pessoa[1] == "C"
                            ? "Consulta"
                            : "Exame"}
                      </p>
                      <p className="number">
                        {idx + 1} - {pessoa}
                      </p>
                    </li>
                    <p className="queue-arrow">→</p>
                  </>
                ))}
              </ul>
            ) : (
              <>
                <p>Não há ninguém na fila.</p>
                <br />
              </>
            )}
            <div className="room-desk-container">
              <div className="tv-bg">
                <div className="tv-main">
                  <div className="number-call-tv">
                    {listaChamadosRef.current.length > 0 ? (
                      <>
                        <h4>Senha chamada:</h4>
                        <h3
                          style={
                            chamaSenhaRef.current
                              ? { animationName: "numberAppearAnim" }
                              : { animationName: "" }
                          }
                          className={chamaSenhaRef.current ? "number-text-tv-anim" : ""}
                        >
                          {listaChamadosRef.current[0]}
                        </h3>
                      </>
                    ) : (
                      <div>
                        Aguardando alguém ser chamado...
                        <br />
                        <br />
                        <br />
                        <br />
                        <br />
                      </div>
                    )}
                  </div>
                  <h4 className="last-called-title">Últimas senhas</h4>
                  <div className="last-called-container">
                    {listaChamadosRef.current.map((senha, idx) => (
                      <span key={idx}>{senha}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="call-button-container">
                {warning ? <p className="warning-text">{warning}</p> : <></>}
                <button
                  onClick={() => callSenha(false)}
                  className="call-next-button"
                >
                  Chamar próximo da fila
                </button>
                <button onClick={callSenhaAuto} className="call-next-button">
                  Chamar automaticamente
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <div className="footer">
        <div className="client-line">
          <img src={frogSprite} height={100} />
          <img src={homemSprite} height={120} />
          <img src={bebeSprite} height={110} />
          <img src={senhoraSprite} height={120} />
          <img src={atendenteSprite} height={140} />
        </div>

        <div className="credits">
          Desenvolvido por <br /> Darcy Salmazzo e Júlia Rodrigues
        </div>
      </div>
    </>
  );
}
