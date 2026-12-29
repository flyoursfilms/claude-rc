# Baixa um tema do Overture Maps só no recorte pedido: overture.py TEMA/type=TIPO colunas saida.json
import sys,os,json,time
import pyarrow.fs as fs,pyarrow.dataset as ds,pyarrow.compute as pc
VERSAO='2026-12-16.0'
OESTE,LESTE,SUL,NORTE=-39.80,-39.68,-17.60,-17.48   # recorte de Teixeira de Freitas
t0=time.time();tema,cols,saida=sys.argv[1],sys.argv[2].split(','),sys.argv[3]
kw={}
if os.environ.get('HTTPS_PROXY'):kw['proxy_options']=os.environ['HTTPS_PROXY']
if os.environ.get('SSL_CERT_FILE'):kw['tls_ca_file_path']=os.environ['SSL_CERT_FILE']
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',**kw)
d=ds.dataset(f'overturemaps-us-west-2/release/{VERSAO}/theme={tema}/',filesystem=s3,format='parquet')
b=lambda k:pc.field('bbox',k)
T=d.to_table(columns=[c for c in cols if c in d.schema.names],filter=(b('xmin')<LESTE)&(b('xmax')>OESTE)&(b('ymin')<NORTE)&(b('ymax')>SUL))
json.dump(T.to_pylist(),open(saida,'w'),default=lambda o:o.hex() if isinstance(o,bytes) else str(o))
print(saida,T.num_rows,round(time.time()-t0),'s')
