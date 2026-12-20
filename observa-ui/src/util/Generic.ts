function add<T extends number,V extends number>(a:T,b:V):number{
    return (a + b) ;
}

console.log(add(1,2));

interface Person {
    name: string;
    age: number;
}

