<?php $r=$_SERVER['DOCUMENT_ROOT'];$p=urldecode(parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH));
if(strpos($p,'/private')===0){http_response_code(403);exit;}
if($p!=='/'&&is_file($r.$p))return false;
if(is_file($r.rtrim($p,'/').'.html')){header('Content-Type: text/html; charset=utf-8');readfile($r.rtrim($p,'/').'.html');exit;}
if($p==='/'){readfile($r.'/index.html');exit;} http_response_code(404);echo 404;
