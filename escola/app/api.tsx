export default class Api{
    static urlBase = "http://localhost:3000/";

    static getEndpoint(endpoint: string): string {
        return `${this.urlBase}${endpoint}`;
    }
}