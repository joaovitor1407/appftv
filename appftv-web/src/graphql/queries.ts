import { gql } from "@apollo/client";

export const GET_QUADRAS = gql`
  query getQuadrasList {
    getQuadrasList {
      id
      nome
      tipo
    }
  }
`;
