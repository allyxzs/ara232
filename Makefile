.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara232 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara232 demo

grafico:
	./bin/ara232 grafico assets/grafico.svg

serve:
	./bin/ara232 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara232 grafico /tmp/grafico-232.svg
	diff assets/grafico.svg /tmp/grafico-232.svg
	./bin/ara232 demo > /dev/null
	./bin/ara232 dividir exemplo/cooperativa-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
