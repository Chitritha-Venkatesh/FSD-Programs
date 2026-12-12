console.log("Hello World!!!");

function sum(a, b) {
    return a + b;
}

if (typeof alert === "function") {
    alert("The sum of 5 and 7 is: " + sum(5, 7));
} else {
    console.log("The sum of 5 and 7 is: " + sum(5, 7));
}