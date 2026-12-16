"""Gera print.png e demo.gif com PIL, refletindo a UI verde-âmbar real."""
from PIL import Image, ImageDraw, ImageFont

BG, VERDE, AMBAR, TEXTO, MUT, CARTAO = (
    "#07130d", "#2ee59d", "#ffb52e", "#eafff3", "#9fd8bb", "#0c2417")


def fonte(tamanho, negrito=False):
    try:
        return ImageFont.truetype(
            "DejaVuSans-Bold.ttf" if negrito else "DejaVuSans.ttf", tamanho)
    except OSError:
        return ImageFont.load_default()


MEMBROS = [
    ("Ana", 132, 1303.34, 1466.25), ("Beto", 110, 1303.34, 1221.88),
    ("Cida", 154, 1303.33, 1710.62), ("Davi", 88, 1303.33, 977.50),
    ("Elisa", 121, 1303.33, 1344.06), ("Fabio", 99, 1303.33, 1099.69),
]
PAPEIS = [
    [("coordenação", "Ana"), ("tesouraria", "Beto"),
     ("secretaria", "Cida"), ("produção", "Davi")],
    [("coordenação", "Beto"), ("tesouraria", "Cida"),
     ("secretaria", "Davi"), ("produção", "Elisa")],
    [("coordenação", "Cida"), ("tesouraria", "Davi"),
     ("secretaria", "Elisa"), ("produção", "Fabio")],
]


def brl(v):
    return f"R$ {v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def cena(fracao=1.0):
    img = Image.new("RGB", (1280, 800), BG)
    d = ImageDraw.Draw(img)
    d.ellipse((920, -280, 1520, 320), fill="#0d3d24")
    d.ellipse((-260, 520, 340, 1120), fill="#3d2c07")
    d.rounded_rectangle((36, 30, 92, 86), 16, fill=AMBAR)
    d.text((48, 44), "232", font=fonte(24, True), fill="#07130d")
    d.text((112, 32), "Cooperativas Digitais", font=fonte(30, True), fill=TEXTO)
    d.text((112, 68), "Organização coletiva e divisão justa", font=fonte(17), fill=MUT)
    for i, rotulo in enumerate(["Sobras", "Membros", "Papéis", "Fundos"]):
        x = 780 + i * 118
        d.rounded_rectangle((x, 36, x + 106, 72), 18,
                            fill=AMBAR if i == 0 else CARTAO, outline="#1d5c3a")
        d.text((x + 14, 45), rotulo, font=fonte(15, i == 0),
               fill="#07130d" if i == 0 else TEXTO)
    # sobras + fundos
    d.rounded_rectangle((36, 120, 830, 330), 24, fill=CARTAO, outline="#1d5c3a")
    d.text((62, 140), "Cooperativa de Costura Mãos Unidas — 2026-11",
           font=fonte(19, True), fill=TEXTO)
    d.text((62, 176), brl(15640 * fracao), font=fonte(56, True), fill=AMBAR)
    d.text((62, 244), "distribuível, de R$ 18.400,00 de sobras", font=fonte(16), fill=MUT)
    for i, (rotulo, valor) in enumerate(
            [("Reserva", "R$ 1.840"), ("Educação", "R$ 920"), ("Maior/menor", "1,32×")]):
        x = 62 + i * 252
        d.rounded_rectangle((x, 278, x + 236, 316), 14, outline="#1d5c3a")
        d.text((x + 14, 287), f"{rotulo}: {valor}", font=fonte(16, True), fill=TEXTO)
    # membros
    d.rounded_rectangle((36, 354, 830, 764), 24, fill=CARTAO, outline="#1d5c3a")
    d.text((62, 372), "Divisão por membro", font=fonte(21, True), fill=TEXTO)
    maior = max(i + h for _n, _hh, i, h in MEMBROS)
    for i, (nome, horas, igual, parte_horas) in enumerate(MEMBROS):
        y = 416 + i * 56
        d.text((62, y), f"{nome} · {horas}h", font=fonte(16, True), fill=TEXTO)
        d.text((660, y), brl(igual + parte_horas), font=fonte(16, True), fill=TEXTO)
        w_i = int(igual / maior * 620 * fracao)
        w_h = int(parte_horas / maior * 620 * fracao)
        d.rounded_rectangle((62, y + 26, 62 + w_i, y + 42), 8, fill=AMBAR)
        d.rounded_rectangle((62 + w_i, y + 26, 62 + w_i + w_h, y + 42), 8, fill=VERDE)
    # papéis
    d.rounded_rectangle((854, 120, 1244, 560), 24, fill=CARTAO, outline="#1d5c3a")
    d.text((880, 142), "Papéis rotativos", font=fonte(21, True), fill=TEXTO)
    for ciclo, atribuicoes in enumerate(PAPEIS):
        y = 196 + ciclo * 118
        d.text((880, y), f"Ciclo {ciclo + 1}", font=fonte(17, True), fill=AMBAR)
        for j, (papel, membro) in enumerate(atribuicoes):
            yy = y + 32 + j * 20
            d.text((896, yy), f"{papel} → {membro}", font=fonte(15), fill=TEXTO)
    d.rounded_rectangle((854, 584, 1244, 764), 24, fill=CARTAO, outline="#1d5c3a")
    d.text((880, 606), "Divisão justa", font=fonte(21, True), fill=TEXTO)
    d.text((880, 650), "metade igualitária (âmbar)", font=fonte(16), fill=AMBAR)
    d.text((880, 680), "metade pelas horas (verde)", font=fonte(16), fill=VERDE)
    d.text((880, 720), "Local · 127.0.0.1:2320", font=fonte(15), fill=MUT)
    return img


def main():
    cena().save("assets/print.png")
    quadros = [cena(fracao=(i + 1) / 14).resize((640, 400)) for i in range(14)]
    quadros[0].save("assets/demo.gif", save_all=True, append_images=quadros[1:],
                    duration=190, loop=0)
    print("assets/print.png e assets/demo.gif gerados")


if __name__ == "__main__":
    main()
