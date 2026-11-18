import { Queue, Password, type PasswordType, type ServiceType } from "./queue";

export var filaNormal: Queue = new Queue();
export var filaPreferencial: Queue = new Queue();

var senhasPossiveisNormal: PasswordType = {
  agendamento: [],
  consulta: [],
  exame: [],
};

var senhasPossiveisPreferencial: PasswordType = {
  agendamento: [],
  consulta: [],
  exame: [],
};

var nextPreferencial: boolean = true;

function criarLista() {
  for (let i = 1; i <= 100; i++) {
    if (i < 10) {
      senhasPossiveisPreferencial.agendamento.push("PA00"+ String(i));
      senhasPossiveisPreferencial.consulta.push("PC00"+ String(i));
      senhasPossiveisPreferencial.exame.push("PE00"+ String(i));
      senhasPossiveisNormal.agendamento.push("NA00"+ String(i));
      senhasPossiveisNormal.consulta.push("NC00"+ String(i));
      senhasPossiveisNormal.exame.push("NE00"+ String(i));
    } else if (i < 100) {
      senhasPossiveisPreferencial.agendamento.push("PA0"+ String(i));
      senhasPossiveisPreferencial.consulta.push("PC0"+ String(i));
      senhasPossiveisPreferencial.exame.push("PE0"+ String(i));
      senhasPossiveisNormal.agendamento.push("NA0"+ String(i));
      senhasPossiveisNormal.consulta.push("NC0"+ String(i));
      senhasPossiveisNormal.exame.push("NE0"+ String(i));
    } else {
      senhasPossiveisPreferencial.agendamento.push("PA"+ String(i));
      senhasPossiveisPreferencial.consulta.push("PC"+ String(i));
      senhasPossiveisPreferencial.exame.push("PE"+ String(i));
      senhasPossiveisNormal.agendamento.push("NA"+ String(i));
      senhasPossiveisNormal.consulta.push("NC"+ String(i));
      senhasPossiveisNormal.exame.push("NE", String(i));
    }
  }
}

criarLista();

export function pegarSenha(preferencial: boolean, tipoSenha: ServiceType) {
  if (preferencial) {
    let index: number = Math.floor(
      Math.random() * senhasPossiveisPreferencial[tipoSenha].length,
    );
    let senha: string = senhasPossiveisPreferencial[tipoSenha][index];
    senhasPossiveisPreferencial[tipoSenha].splice(index, 1);
    const senhaFormatada = new Password(senha);
    filaPreferencial.add(senhaFormatada);

    return senhaFormatada.code;
  } else {
    let index: number = Math.floor(
      Math.random() * senhasPossiveisNormal[tipoSenha].length,
    );
    let senha: string = senhasPossiveisNormal[tipoSenha][index];
    senhasPossiveisNormal[tipoSenha].splice(index, 1);
    const senhaFormatada = new Password(senha);
    filaNormal.add(senhaFormatada);

    return senhaFormatada.code;
  }
}

export function chamarSenha() {
  if (filaNormal.isEmpty() && filaPreferencial.isEmpty()) {
    return undefined;
  } else {
    if (nextPreferencial) {
      if (!filaPreferencial.isEmpty()) {
        let senhaChamada: Password = filaPreferencial.remove();
        switch (senhaChamada.code[1]) {
          case "A":
            senhasPossiveisPreferencial.agendamento.push(senhaChamada.code);
            break;
          case "C":
            senhasPossiveisPreferencial.consulta.push(senhaChamada.code);
            break;
          case "E":
            senhasPossiveisPreferencial.exame.push(senhaChamada.code);
            break;
        }
        nextPreferencial = false;
        return senhaChamada;
      }
      nextPreferencial = false;
      return chamarSenha();
    } else {
      if (!filaNormal.isEmpty()) {
        let senhaChamada: Password = filaNormal.remove();
        switch (senhaChamada.code[1]) {
          case "A":
            senhasPossiveisNormal.agendamento.push(senhaChamada.code);
            break;
          case "C":
            senhasPossiveisNormal.consulta.push(senhaChamada.code);
            break;
          case "E":
            senhasPossiveisNormal.exame.push(senhaChamada.code);
            break;
        }
        nextPreferencial = true;
        return senhaChamada;
      }
      nextPreferencial = true;
      return chamarSenha();
    }
  }
}

export function listarSenhas(preferencial: boolean) {
  if (preferencial) {
    let current_node = filaPreferencial.getHead();
    while (Object.keys(current_node).length != 0) {
      current_node = current_node.next;
      return filaPreferencial.toArray();
    }
  } else {
    let current_node = filaNormal.getHead();
    while (Object.keys(current_node).length != 0) {
      current_node = current_node.next;
      return filaNormal.toArray();
    }
  }
}


// Teste caso o professor peça:

pegarSenha(true, "consulta"); //preferencial
pegarSenha(true, "exame"); //preferencial
pegarSenha(false, "agendamento");
pegarSenha(false, "exame");
pegarSenha(false, "consulta");
pegarSenha(true, "agendamento");

console.log("Cabeças das filas");
console.log("Normal: ",filaNormal.getHead());
console.log("Preferencial: ",filaPreferencial.getHead());

console.log("\ntoArray()");
console.log("Normal: ",filaNormal.toArray());
console.log("Preferencial: ",filaPreferencial.toArray());

console.log("\nListarSenhas()");
console.log("Normal: ",listarSenhas(false));
console.log("Preferencial: ",listarSenhas(true)); //preferencial

//alterna entre preferencial e normal
console.log(chamarSenha());
console.log(chamarSenha());
console.log(chamarSenha());
console.log(chamarSenha());
console.log(chamarSenha());
console.log(chamarSenha());
