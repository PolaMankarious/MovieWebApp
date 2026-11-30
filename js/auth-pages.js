(function(){'use strict';const auth=window.CineAuth;
 const signup=document.getElementById('signup-form');
 if(signup){const password=document.getElementById('password'),confirm=document.getElementById('confirmPassword');
 const check=()=>confirm.setCustomValidity(confirm.value!==password.value?'Passwords do not match.':'');
 password.addEventListener('input',check);confirm.addEventListener('input',check);
 signup.addEventListener('submit',e=>{e.preventDefault();check();if(!signup.reportValidity())return;try{
 auth.register({username:signup.elements.username.value,email:signup.elements.email.value,password:password.value,confirmPassword:confirm.value,role:signup.elements.role.value});location.href='login.html';
 }catch(error){auth.message('feedback',error.message);}});}
 const login=document.getElementById('login-form');
 if(login)login.addEventListener('submit',e=>{e.preventDefault();if(!login.reportValidity())return;try{const user=auth.login(login.elements.username.value,login.elements.password.value);location.href=auth.homeFor(user.role);}catch(error){auth.message('feedback',error.message);}});
})();
