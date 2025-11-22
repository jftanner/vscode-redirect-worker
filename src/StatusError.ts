export class StatusError extends Error {
    status: number;
    constructor(status: number, message: string){
        super(message);
        this.status = status;
    }

    get exposedMessage(){
        return this.status < 500 ? this.message : 'Internal Server Error';
    }
}