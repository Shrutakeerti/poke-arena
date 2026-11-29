# Windows version of get-sprites.sh
$b = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown"
New-Item -ItemType Directory -Force -Path "$PSScriptRoot\sprites" | Out-Null
@{pikachu=25; charizard=6; greninja=658; lucario=448}.GetEnumerator() | ForEach-Object {
  Invoke-WebRequest "$b/$($_.Value).gif" -OutFile "$PSScriptRoot\sprites\$($_.Key).gif"; "✓ $($_.Key)"
}
