const prompt = require('prompt-sync')();

let str = prompt("Enter a string: ");

console.log("Length of the string:", str.length);

let start = str.indexOf("JavaScript");

if (start !== -1) {
    let extracted = str.substring(start, start + "JavaScript".length);

    console.log("Extracted word:", extracted);
} else {
    console.log("The word JavaScript is not found");
}

let newString = str.replace("JavaScript", "Python");

console.log("New string after replacement:", newString);

function isPalindrome(str) {
    let reversed = str.split("").reverse().join("");

    return str === reversed;
}

let palindromeStr = prompt("Enter a string to check palindrome: ");

if (isPalindrome(palindromeStr)) {
    console.log(palindromeStr + " is a palindrome");
} else {
    console.log(palindromeStr + " is not a palindrome");
}